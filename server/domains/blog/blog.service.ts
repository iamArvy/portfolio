import { and, asc, count, desc, eq, gt, lte, or, sql, type SQL } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { blog } from '~~/server/db/schema'
import { BadRequestException, NotFoundException } from '~~/server/utils/exceptions'
import { likeAny, nullIfEmpty, offsetOf, readingMinutes } from '~~/server/utils/console.util'
import { resolveSlug } from '~~/server/utils/unique-slug.util'
import { recordActivity } from '~~/server/utils/activity.util'
import { deleteVersions, recordVersion } from '~~/server/utils/version.util'
import type { PostCreateBody, PostListQuery, PostUpdateBody } from '~~/shared/schemas'
import type { ActivityType, BlogPost, Paginated, PostStatus } from '~~/shared/types/console'
import { toPostDto } from './blog.mapper'

type PostRow = typeof blog.$inferSelect
type PostInput = Partial<Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt'>>

class BlogService {
  // ------------------------------------------------------------------
  // Reads
  // ------------------------------------------------------------------

  async list(query: PostListQuery): Promise<Paginated<BlogPost>> {
    const now = new Date()
    const conditions: (SQL | undefined)[] = []

    if (query.status !== 'all') conditions.push(this.statusCondition(query.status, now))
    if (query.tag) conditions.push(sql`instr(${blog.tags}, ${JSON.stringify(query.tag)}) > 0`)
    if (query.search) conditions.push(likeAny([blog.name, blog.description, blog.slug], query.search))

    const where = conditions.length ? and(...conditions) : undefined

    const sortKey = query.sort ?? 'updatedAt'
    const direction = query.direction ?? (sortKey === 'title' ? 'asc' : 'desc')
    const sortColumn =
      sortKey === 'title' ? blog.name
        : sortKey === 'publishedAt' ? sql`coalesce(${blog.publishedAt}, ${blog.scheduledAt}, ${blog.createdAt})`
          : sortKey === 'createdAt' ? blog.createdAt
            : sql`coalesce(${blog.updatedAt}, ${blog.createdAt})`

    const [totalRow] = await db.select({ value: count() }).from(blog).where(where)

    const rows = await db
      .select()
      .from(blog)
      .where(where)
      .orderBy(direction === 'asc' ? asc(sortColumn) : desc(sortColumn), desc(blog.createdAt))
      .limit(query.pageSize)
      .offset(offsetOf(query.page, query.pageSize))

    return {
      items: rows.map((row) => toPostDto(row, now)),
      total: totalRow?.value ?? 0,
      page: query.page,
      pageSize: query.pageSize
    }
  }

  async get(id: string): Promise<BlogPost> {
    return toPostDto(await this.requireRow(id))
  }

  async all(): Promise<BlogPost[]> {
    const now = new Date()
    const rows = await db.select().from(blog).orderBy(desc(blog.createdAt))
    return rows.map((row) => toPostDto(row, now))
  }

  /** Tag usage across all posts (console) or published posts only (public). */
  async tags(options: { publishedOnly?: boolean } = {}): Promise<{ name: string; count: number }[]> {
    const rows = await db
      .select({ tags: blog.tags })
      .from(blog)
      .where(options.publishedOnly ? this.statusCondition('published', new Date()) : undefined)

    const counts = new Map<string, number>()
    for (const row of rows) {
      for (const tag of row.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }

    return [...counts.entries()]
      .map(([name, total]) => ({ name, count: total }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }

  // ------------------------------------------------------------------
  // Writes
  // ------------------------------------------------------------------

  async create(input: PostCreateBody): Promise<BlogPost> {
    const title = input.title.trim()
    const slug = await resolveSlug({
      table: blog,
      idColumn: blog.id,
      slugColumn: blog.slug,
      desired: input.slug || title,
      strict: !!input.slug
    })

    const status = input.status ?? 'draft'
    const id = crypto.randomUUID()

    await db.insert(blog).values({
      id,
      slug,
      ...this.rowValues({ ...input, title }),
      ...this.statusValues(status, input.scheduledAt, null, input.publishedAt),
      readingMinutes: input.readingTime ?? readingMinutes(input.content ?? '')
    })

    const dto = await this.get(id)

    await recordVersion('post', id, dto, 'Created')
    await recordActivity({
      type: this.activityTypeFor(status, undefined, true),
      entityType: 'post',
      entityId: id,
      description: `Created post "${dto.title}"`,
      link: `/console/blog/${id}`
    })

    return dto
  }

  /** autosave skips version snapshots and activity events. */
  async update(id: string, input: PostUpdateBody): Promise<BlogPost> {
    const { autosave, changeDescription, ...fields } = input
    return await this.apply(id, fields, { autosave: !!autosave, changeDescription, activity: true })
  }

  async setStatus(id: string, status: PostStatus, scheduledAt?: string | null): Promise<BlogPost> {
    return await this.apply(
      id,
      { status, ...(scheduledAt !== undefined ? { scheduledAt } : {}) },
      { autosave: false, changeDescription: `Status changed to ${status}`, activity: true }
    )
  }

  async remove(id: string) {
    const existing = await this.requireRow(id)

    await db.delete(blog).where(eq(blog.id, id))
    await deleteVersions('post', id)

    await recordActivity({
      type: 'post.deleted',
      entityType: 'post',
      entityId: null,
      description: `Deleted post "${existing.name}"`,
      link: '/console/blog'
    })
  }

  async duplicate(id: string): Promise<BlogPost> {
    const source = await this.get(id)

    const copy = await this.create({
      title: `${source.title} (copy)`,
      excerpt: source.excerpt,
      content: source.content,
      coverUrl: source.coverUrl,
      tags: source.tags,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      readingTime: source.readingTime,
      status: 'draft'
    })

    await recordVersion('post', copy.id, copy, `Duplicated from "${source.title}"`)

    return copy
  }

  async restoreSnapshot(id: string, snapshot: BlogPost, versionNumber: number): Promise<BlogPost> {
    const { id: _id, createdAt: _c, updatedAt: _u, ...fields } = snapshot

    // A restored "scheduled" post whose date has passed would be rejected; fall back to draft.
    const stale = fields.status === 'scheduled' && (!fields.scheduledAt || new Date(fields.scheduledAt) <= new Date())

    return await this.apply(
      id,
      { ...fields, ...(stale ? { status: 'draft' as const, scheduledAt: null } : {}) },
      { autosave: false, changeDescription: `Restored from v${versionNumber}`, activity: false, slugMode: 'soft' }
    )
  }

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------

  async listPublic(options: { tag?: string; limit?: number } = {}): Promise<BlogPost[]> {
    const now = new Date()
    const conditions: (SQL | undefined)[] = [this.statusCondition('published', now)]
    if (options.tag) conditions.push(sql`instr(${blog.tags}, ${JSON.stringify(options.tag)}) > 0`)

    const query = db
      .select()
      .from(blog)
      .where(and(...conditions))
      .orderBy(desc(sql`coalesce(${blog.publishedAt}, ${blog.scheduledAt}, ${blog.createdAt})`))

    const rows = options.limit ? await query.limit(options.limit) : await query
    return rows.map((row) => toPostDto(row, now))
  }

  async getPublicBySlug(slug: string): Promise<BlogPost> {
    const now = new Date()
    const [row] = await db
      .select()
      .from(blog)
      .where(and(eq(blog.slug, slug), this.statusCondition('published', now)))
      .limit(1)

    if (!row) throw new NotFoundException('Post not found')

    return toPostDto(row, now)
  }

  // ------------------------------------------------------------------
  // Internals
  // ------------------------------------------------------------------

  private statusCondition(status: PostStatus, now: Date): SQL | undefined {
    if (status === 'published') {
      return or(eq(blog.status, 'published'), and(eq(blog.status, 'scheduled'), lte(blog.scheduledAt, now)))
    }
    if (status === 'scheduled') return and(eq(blog.status, 'scheduled'), gt(blog.scheduledAt, now))
    return eq(blog.status, 'draft')
  }

  private async apply(
    id: string,
    input: PostInput,
    options: { autosave: boolean; changeDescription?: string; activity: boolean; slugMode?: 'strict' | 'soft' }
  ): Promise<BlogPost> {
    const existing = await this.requireRow(id)
    const values: Partial<typeof blog.$inferInsert> = this.rowValues(input)

    if (input.slug !== undefined) {
      values.slug = await resolveSlug({
        table: blog,
        idColumn: blog.id,
        slugColumn: blog.slug,
        desired: input.slug || input.title || existing.name,
        excludeId: id,
        strict: !!input.slug && options.slugMode !== 'soft'
      })
    }

    if (input.content !== undefined && input.readingTime === undefined) {
      values.readingMinutes = readingMinutes(input.content)
    }
    if (input.readingTime !== undefined) values.readingMinutes = input.readingTime

    // The editor sends the whole form, so only react to a real status/schedule change.
    const requestedAt = input.scheduledAt ? new Date(input.scheduledAt) : null
    const sameSecond = (a: Date | null, b: Date | null) =>
      (a ? Math.floor(a.getTime() / 1000) : null) === (b ? Math.floor(b.getTime() / 1000) : null)

    const statusChanged = input.status !== undefined && input.status !== existing.status
    const rescheduled =
      input.status === 'scheduled' && input.scheduledAt !== undefined && !sameSecond(requestedAt, existing.scheduledAt)

    if (statusChanged || rescheduled) {
      const next = input.status ?? existing.status
      Object.assign(values, this.statusValues(next, input.scheduledAt, existing, input.publishedAt))
    }

    await db.update(blog).set({ ...values, updatedAt: new Date() }).where(eq(blog.id, id))

    const dto = await this.get(id)

    if (!options.autosave) {
      await recordVersion('post', id, dto, options.changeDescription ?? '')

      if (options.activity) {
        await recordActivity({
          type: this.activityTypeFor(dto.status, statusChanged ? existing.status : undefined, false),
          entityType: 'post',
          entityId: id,
          description: statusChanged
            ? `Post "${dto.title}" moved from ${existing.status} to ${dto.status}`
            : `Updated post "${dto.title}"`,
          link: `/console/blog/${id}`
        })
      }
    }

    return dto
  }

  private activityTypeFor(status: PostStatus, previous: PostStatus | undefined, created: boolean): ActivityType {
    if (created) return status === 'published' ? 'post.published' : status === 'scheduled' ? 'post.scheduled' : 'post.created'
    if (previous === undefined) return 'post.updated'
    if (status === 'published') return 'post.published'
    if (status === 'scheduled') return 'post.scheduled'
    return previous === 'published' || previous === 'scheduled' ? 'post.unpublished' : 'post.updated'
  }

  private rowValues(input: PostInput): Partial<typeof blog.$inferInsert> {
    const values: Partial<typeof blog.$inferInsert> = {}

    if (input.title !== undefined) values.name = input.title.trim()
    if (input.excerpt !== undefined) values.description = input.excerpt
    if (input.content !== undefined) values.content = input.content
    if (input.coverUrl !== undefined) values.image = nullIfEmpty(input.coverUrl) ?? null
    if (input.tags !== undefined) values.tags = [...new Set(input.tags)]
    if (input.seoTitle !== undefined) values.seoTitle = nullIfEmpty(input.seoTitle) ?? null
    if (input.seoDescription !== undefined) values.seoDescription = nullIfEmpty(input.seoDescription) ?? null

    return values
  }

  private statusValues(
    status: PostStatus,
    scheduledAtInput: string | null | undefined,
    current: Pick<PostRow, 'publishedAt' | 'scheduledAt'> | null,
    requestedPublishedAt?: string | null
  ) {
    if (status === 'scheduled') {
      const at = scheduledAtInput ? new Date(scheduledAtInput) : (current?.scheduledAt ?? null)

      if (!at) throw new BadRequestException('A scheduled date is required')
      if (at <= new Date()) throw new BadRequestException('The scheduled date must be in the future')

      return { status, scheduledAt: at, publishedAt: null }
    }

    if (status === 'published') {
      const requested = requestedPublishedAt ? new Date(requestedPublishedAt) : null
      return { status, scheduledAt: null, publishedAt: requested ?? current?.publishedAt ?? new Date() }
    }

    return { status, scheduledAt: null, publishedAt: null }
  }

  private async requireRow(id: string): Promise<PostRow> {
    const [row] = await db.select().from(blog).where(eq(blog.id, id)).limit(1)
    if (!row) throw new NotFoundException('Post not found')
    return row
  }
}

export const blogService = new BlogService()
