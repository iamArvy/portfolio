import { and, asc, count, desc, eq, inArray, max, sql, type SQL } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { projects, projectStack, projectTypes, stack } from '~~/server/db/schema'
import { BadRequestException, NotFoundException } from '~~/server/utils/exceptions'
import { MAX_IN, runBatch } from '~~/server/utils/db.util'
import { likeAny, nullIfEmpty, offsetOf } from '~~/server/utils/console.util'
import { resolveSlug } from '~~/server/utils/unique-slug.util'
import { recordActivity } from '~~/server/utils/activity.util'
import { deleteVersions, recordVersion } from '~~/server/utils/version.util'
import type { ProjectCreateBody, ProjectListQuery, ProjectUpdateBody } from '~~/shared/schemas'
import type { ActivityType, Paginated, Project, ProjectStatus, PublicProject } from '~~/shared/types/console'
import { stackToolService } from '../../stack/services/tool.service'
import { settingsService } from '../../settings/settings.service'
import { toProjectDto } from '../project.mapper'
import { projectTypeService } from './project-type.service'

type ProjectRow = typeof projects.$inferSelect
type ProjectInput = Partial<Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>

class ProjectService {
  // ------------------------------------------------------------------
  // Reads
  // ------------------------------------------------------------------

  async list(query: ProjectListQuery): Promise<Paginated<Project>> {
    const conditions: (SQL | undefined)[] = []

    if (query.status !== 'all') conditions.push(eq(projects.status, query.status))
    if (query.featured !== undefined) conditions.push(eq(projects.featured, query.featured))
    if (query.typeId) conditions.push(eq(projects.typeId, query.typeId))
    if (query.technologyId) {
      conditions.push(inArray(
        projects.id,
        db.select({ id: projectStack.projectId }).from(projectStack).where(eq(projectStack.stackId, query.technologyId))
      ))
    }
    if (query.search) conditions.push(likeAny([projects.name, projects.description, projects.slug], query.search))

    const where = conditions.length ? and(...conditions) : undefined

    const sortKey = query.sort ?? 'order'
    const direction = query.direction ?? (sortKey === 'title' || sortKey === 'order' ? 'asc' : 'desc')
    const sortColumn =
      sortKey === 'title' ? projects.name
        : sortKey === 'updatedAt' ? sql`coalesce(${projects.updatedAt}, ${projects.createdAt})`
          : sortKey === 'createdAt' ? projects.createdAt
            : sortKey === 'rating' ? projects.rating
              : projects.sortOrder

    const [totalRow] = await db.select({ value: count() }).from(projects).where(where)

    const rows = await db
      .select()
      .from(projects)
      .where(where)
      .orderBy(direction === 'asc' ? asc(sortColumn) : desc(sortColumn), desc(projects.createdAt))
      .limit(query.pageSize)
      .offset(offsetOf(query.page, query.pageSize))

    const links = await this.technologyIdsFor(rows.map((row) => row.id))

    return {
      items: rows.map((row) => toProjectDto(row, links.get(row.id) ?? [])),
      total: totalRow?.value ?? 0,
      page: query.page,
      pageSize: query.pageSize
    }
  }

  async get(id: string): Promise<Project> {
    const row = await this.requireRow(id)
    const links = await this.technologyIdsFor([id])
    return toProjectDto(row, links.get(id) ?? [])
  }

  /** Every project, unpaginated (export, stats). */
  async all(): Promise<Project[]> {
    const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder))
    const links = await this.technologyIdsFor(rows.map((row) => row.id))
    return rows.map((row) => toProjectDto(row, links.get(row.id) ?? []))
  }

  // ------------------------------------------------------------------
  // Writes
  // ------------------------------------------------------------------

  async create(input: ProjectCreateBody): Promise<Project> {
    const title = input.title.trim()
    const slug = await resolveSlug({
      table: projects,
      idColumn: projects.id,
      slugColumn: projects.slug,
      desired: input.slug || title,
      strict: !!input.slug
    })

    if (input.typeId) await this.assertTypeExists(input.typeId)
    const technologyIds = [...new Set(input.technologyIds ?? [])]
    await this.assertTechnologiesExist(technologyIds)

    const [last] = await db.select({ value: max(projects.sortOrder) }).from(projects)
    const id = crypto.randomUUID()
    const status = input.status ?? 'draft'

    await runBatch([
      db.insert(projects).values({
        id,
        slug,
        ...this.rowValues({ ...input, title }),
        ...this.statusValues(status, null, input.publishedAt),
        sortOrder: input.order ?? (last?.value ?? -1) + 1
      }),
      ...this.linkStatements(id, technologyIds, false)
    ])

    const dto = await this.get(id)

    await recordVersion('project', id, dto, 'Created')
    await recordActivity({
      type: status === 'published' ? 'project.published' : 'project.created',
      entityType: 'project',
      entityId: id,
      description: `${status === 'published' ? 'Published' : 'Created'} project "${dto.title}"`,
      link: `/console/projects/${id}`
    })

    return dto
  }

  async update(id: string, input: ProjectUpdateBody): Promise<Project> {
    const { changeDescription, ...fields } = input
    return await this.apply(id, fields, { changeDescription, activity: true })
  }

  async setStatus(id: string, status: ProjectStatus): Promise<Project> {
    return await this.apply(id, { status }, { changeDescription: `Status changed to ${status}`, activity: true })
  }

  async remove(id: string) {
    const existing = await this.requireRow(id)

    await runBatch([
      db.delete(projectStack).where(eq(projectStack.projectId, id)),
      db.delete(projects).where(eq(projects.id, id))
    ])

    await deleteVersions('project', id)
    await settingsService.removeFeaturedProject(id)

    await recordActivity({
      type: 'project.deleted',
      entityType: 'project',
      entityId: null,
      description: `Deleted project "${existing.name}"`,
      link: '/console/projects'
    })
  }

  async duplicate(id: string): Promise<Project> {
    const source = await this.get(id)

    const copy = await this.create({
      title: `${source.title} (copy)`,
      description: source.description,
      content: source.content,
      typeId: source.typeId,
      coverUrl: source.coverUrl,
      gallery: source.gallery,
      technologyIds: source.technologyIds,
      githubUrl: source.githubUrl,
      liveUrl: source.liveUrl,
      featured: false,
      rating: source.rating,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      status: 'draft'
    })

    await recordVersion('project', copy.id, copy, `Duplicated from "${source.title}"`)

    return copy
  }

  async reorder(orderedIds: string[]) {
    await runBatch(
      orderedIds.map((id, index) =>
        db.update(projects).set({ sortOrder: index }).where(eq(projects.id, id))
      )
    )
  }

  /** Applies a stored snapshot (used by version restore). Does not log its own activity. */
  async restoreSnapshot(id: string, snapshot: Project, versionNumber: number): Promise<Project> {
    const { id: _id, createdAt: _c, updatedAt: _u, order: _o, ...fields } = snapshot
    const technologyIds = await this.existingTechnologyIds(fields.technologyIds)
    const typeId = fields.typeId && (await this.typeExists(fields.typeId)) ? fields.typeId : null

    return await this.apply(
      id,
      { ...fields, technologyIds, typeId },
      { changeDescription: `Restored from v${versionNumber}`, activity: false, slugMode: 'soft' }
    )
  }

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------

  async listPublic(options: { featured?: boolean; limit?: number } = {}): Promise<PublicProject[]> {
    const where = and(
      eq(projects.status, 'published'),
      options.featured === undefined ? undefined : eq(projects.featured, options.featured)
    )

    const query = db
      .select()
      .from(projects)
      .where(where)
      .orderBy(asc(projects.sortOrder), desc(projects.createdAt))

    const rows = options.limit ? await query.limit(options.limit) : await query

    return await this.hydratePublic(rows)
  }

  async getPublicBySlug(slug: string): Promise<PublicProject> {
    const [row] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.slug, slug), eq(projects.status, 'published')))
      .limit(1)

    if (!row) throw new NotFoundException('Project not found')

    const [project] = await this.hydratePublic([row])
    return project!
  }

  // ------------------------------------------------------------------
  // Internals
  // ------------------------------------------------------------------

  private async apply(
    id: string,
    input: ProjectInput,
    options: { changeDescription?: string; activity: boolean; slugMode?: 'strict' | 'soft' }
  ): Promise<Project> {
    const existing = await this.requireRow(id)
    const values: Partial<typeof projects.$inferInsert> = this.rowValues(input)

    if (input.slug !== undefined) {
      values.slug = await resolveSlug({
        table: projects,
        idColumn: projects.id,
        slugColumn: projects.slug,
        desired: input.slug || input.title || existing.name,
        excludeId: id,
        strict: !!input.slug && options.slugMode !== 'soft'
      })
    }

    if (input.typeId) await this.assertTypeExists(input.typeId)

    let statusChange: { from: ProjectStatus; to: ProjectStatus } | null = null
    if (input.status !== undefined && input.status !== existing.status) {
      Object.assign(values, this.statusValues(input.status, existing.publishedAt, input.publishedAt))
      statusChange = { from: existing.status, to: input.status }
    }

    const statements: unknown[] = [
      db.update(projects).set({ ...values, updatedAt: new Date() }).where(eq(projects.id, id))
    ]

    if (input.technologyIds !== undefined) {
      const technologyIds = [...new Set(input.technologyIds)]
      await this.assertTechnologiesExist(technologyIds)
      statements.push(...this.linkStatements(id, technologyIds, true))
    }

    await runBatch(statements)

    const dto = await this.get(id)

    await recordVersion('project', id, dto, options.changeDescription ?? '')

    if (options.activity) {
      await recordActivity({
        type: this.activityType(statusChange),
        entityType: 'project',
        entityId: id,
        description: statusChange
          ? `Project "${dto.title}" moved from ${statusChange.from} to ${statusChange.to}`
          : `Updated project "${dto.title}"`,
        link: `/console/projects/${id}`
      })
    }

    return dto
  }

  private activityType(change: { from: ProjectStatus; to: ProjectStatus } | null): ActivityType {
    if (!change) return 'project.updated'
    if (change.to === 'published') return 'project.published'
    if (change.to === 'archived') return 'project.archived'
    return change.from === 'published' ? 'project.unpublished' : 'project.updated'
  }

  /** Maps API fields onto columns; only provided fields are included. */
  private rowValues(input: ProjectInput): Partial<typeof projects.$inferInsert> {
    const values: Partial<typeof projects.$inferInsert> = {}

    if (input.title !== undefined) values.name = input.title.trim()
    if (input.description !== undefined) values.description = input.description
    if (input.content !== undefined) values.content = input.content
    if (input.typeId !== undefined) values.typeId = input.typeId
    if (input.coverUrl !== undefined) values.image = nullIfEmpty(input.coverUrl) ?? null
    if (input.gallery !== undefined) values.gallery = input.gallery
    if (input.githubUrl !== undefined) values.repositoryUrl = nullIfEmpty(input.githubUrl) ?? null
    if (input.liveUrl !== undefined) values.liveUrl = nullIfEmpty(input.liveUrl) ?? null
    if (input.featured !== undefined) values.featured = input.featured
    if (input.rating !== undefined) values.rating = input.rating
    if (input.order !== undefined) values.sortOrder = input.order
    if (input.seoTitle !== undefined) values.seoTitle = nullIfEmpty(input.seoTitle) ?? null
    if (input.seoDescription !== undefined) values.seoDescription = nullIfEmpty(input.seoDescription) ?? null

    return values
  }

  /** Keeps the legacy `published` flag and publishedAt consistent with status. */
  private statusValues(status: ProjectStatus, currentPublishedAt: Date | null, requested?: string | null) {
    const requestedDate = requested ? new Date(requested) : null

    return {
      status,
      published: status === 'published',
      publishedAt:
        status === 'draft' ? null
          : status === 'published' ? (requestedDate ?? currentPublishedAt ?? new Date())
            : currentPublishedAt
    }
  }

  private linkStatements(projectId: string, technologyIds: string[], replace: boolean) {
    const statements: unknown[] = []

    if (replace) statements.push(db.delete(projectStack).where(eq(projectStack.projectId, projectId)))
    if (technologyIds.length) {
      statements.push(
        db.insert(projectStack).values(technologyIds.map((stackId) => ({ projectId, stackId })))
      )
    }

    return statements
  }

  private async requireRow(id: string): Promise<ProjectRow> {
    const [row] = await db.select().from(projects).where(eq(projects.id, id)).limit(1)
    if (!row) throw new NotFoundException('Project not found')
    return row
  }

  private async typeExists(id: string) {
    const [row] = await db.select({ id: projectTypes.id }).from(projectTypes).where(eq(projectTypes.id, id)).limit(1)
    return !!row
  }

  private async assertTypeExists(id: string) {
    if (!(await this.typeExists(id))) throw new BadRequestException('Invalid project type')
  }

  private async existingTechnologyIds(ids: string[]) {
    if (!ids.length) return []
    const rows = await db.select({ id: stack.id }).from(stack).where(inArray(stack.id, ids))
    const found = new Set(rows.map((row) => row.id))
    return ids.filter((id) => found.has(id))
  }

  private async assertTechnologiesExist(ids: string[]) {
    if (!ids.length) return
    const found = await this.existingTechnologyIds(ids)
    if (found.length !== ids.length) throw new BadRequestException('One or more technologies do not exist')
  }

  private async technologyIdsFor(ids: string[]): Promise<Map<string, string[]>> {
    const map = new Map<string, string[]>()
    if (!ids.length) return map

    // D1 allows 100 bound params per statement: beyond MAX_IN, read the (small) link table whole.
    const rows = ids.length <= MAX_IN
      ? await db.select().from(projectStack).where(inArray(projectStack.projectId, ids))
      : await db.select().from(projectStack)

    const wanted = new Set(ids)
    for (const row of rows) {
      if (!wanted.has(row.projectId)) continue
      const list = map.get(row.projectId) ?? []
      list.push(row.stackId)
      map.set(row.projectId, list)
    }

    return map
  }

  private async hydratePublic(rows: ProjectRow[]): Promise<PublicProject[]> {
    if (!rows.length) return []

    const [links, types, tools] = await Promise.all([
      this.technologyIdsFor(rows.map((row) => row.id)),
      projectTypeService.list(),
      stackToolService.list()
    ])

    const typeById = new Map(types.map((type) => [type.id, type]))
    const toolById = new Map(tools.map((tool) => [tool.id, tool]))

    return rows.map((row) => {
      const technologyIds = links.get(row.id) ?? []
      return {
        ...toProjectDto(row, technologyIds),
        type: row.typeId ? (typeById.get(row.typeId) ?? null) : null,
        technologies: technologyIds.flatMap((techId) => {
          const tool = toolById.get(techId)
          return tool ? [tool] : []
        })
      }
    })
  }
}

export const projectService = new ProjectService()
