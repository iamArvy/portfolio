import { desc, eq, sql } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { ideas } from '~~/server/db/schema'
import { NotFoundException } from '~~/server/utils/exceptions'
import { recordActivity } from '~~/server/utils/activity.util'
import type { IdeaCreateBody, IdeaUpdateBody } from '~~/shared/schemas'
import type { BlogPost, Idea, Project } from '~~/shared/types/console'
import { blogService } from '../blog/blog.service'
import { projectService } from '../project/services/project.service'

const toDto = (row: typeof ideas.$inferSelect): Idea => ({
  id: row.id,
  title: row.title,
  description: row.description,
  category: row.category,
  tags: row.tags ?? [],
  priority: row.priority,
  status: row.status,
  pinned: row.pinned,
  createdAt: row.createdAt.toISOString(),
  updatedAt: (row.updatedAt ?? row.createdAt).toISOString()
})

class IdeaService {
  async list(): Promise<Idea[]> {
    const rows = await db
      .select()
      .from(ideas)
      .orderBy(desc(ideas.pinned), desc(sql`coalesce(${ideas.updatedAt}, ${ideas.createdAt})`))

    return rows.map(toDto)
  }

  async get(id: string): Promise<Idea> {
    const [row] = await db.select().from(ideas).where(eq(ideas.id, id)).limit(1)
    if (!row) throw new NotFoundException('Idea not found')
    return toDto(row)
  }

  async create(input: IdeaCreateBody): Promise<Idea> {
    const [row] = await db.insert(ideas).values({
      title: input.title.trim(),
      description: input.description ?? '',
      category: input.category ?? 'Project',
      tags: [...new Set(input.tags ?? [])],
      priority: input.priority ?? 'medium',
      status: input.status ?? 'inbox',
      pinned: input.pinned ?? false
    }).returning()

    await recordActivity({
      type: 'idea.created',
      entityType: 'idea',
      entityId: row!.id,
      description: `Captured idea "${row!.title}"`,
      link: '/console/ideas'
    })

    return toDto(row!)
  }

  async update(id: string, input: IdeaUpdateBody): Promise<Idea> {
    await this.get(id)

    const values: Partial<typeof ideas.$inferInsert> = {}
    if (input.title !== undefined) values.title = input.title.trim()
    if (input.description !== undefined) values.description = input.description
    if (input.category !== undefined) values.category = input.category
    if (input.tags !== undefined) values.tags = [...new Set(input.tags)]
    if (input.priority !== undefined) values.priority = input.priority
    if (input.status !== undefined) values.status = input.status
    if (input.pinned !== undefined) values.pinned = input.pinned

    await db.update(ideas).set({ ...values, updatedAt: new Date() }).where(eq(ideas.id, id))

    return await this.get(id)
  }

  async remove(id: string) {
    await this.get(id)
    await db.delete(ideas).where(eq(ideas.id, id))
  }

  /** Creates a draft project from an idea and marks the idea as in progress. */
  async convertToProject(id: string): Promise<Project> {
    const idea = await this.get(id)

    const project = await projectService.create({
      title: idea.title,
      description: idea.description.slice(0, 300),
      content: idea.description,
      status: 'draft'
    })

    await this.update(id, { status: 'in_progress' })
    return project
  }

  /** Creates a draft post from an idea and marks the idea as in progress. */
  async convertToPost(id: string): Promise<BlogPost> {
    const idea = await this.get(id)

    const post = await blogService.create({
      title: idea.title,
      excerpt: idea.description.slice(0, 300),
      content: idea.description,
      tags: idea.tags,
      status: 'draft'
    })

    await this.update(id, { status: 'in_progress' })
    return post
  }
}

export const ideaService = new IdeaService()
