import { asc, count, desc, eq, sql } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { blog, projects, projectStack, projectTypes, stack, stackToolCategory } from '~~/server/db/schema'
import { effectiveStatus } from '../blog/blog.mapper'
import type { ContentStats } from '~~/shared/types/console'

class StatsService {
  async overview(): Promise<ContentStats> {
    const now = new Date()

    const [
      projectGroups, postRows, toolGroups, typeCounts, categoryCounts, topTools, recentProjects, recentPosts,
    ] = await Promise.all([
      db.select({ status: projects.status, featured: projects.featured, n: count() })
        .from(projects).groupBy(projects.status, projects.featured),
      db.select({ status: blog.status, scheduledAt: blog.scheduledAt }).from(blog),
      db.select({ visible: stack.visible, n: count() }).from(stack).groupBy(stack.visible),
      db.select({ name: projectTypes.name, n: count(projects.id) })
        .from(projectTypes).leftJoin(projects, eq(projects.typeId, projectTypes.id))
        .groupBy(projectTypes.id).orderBy(asc(projectTypes.name)),
      db.select({ name: stackToolCategory.name, n: count(stack.id) })
        .from(stackToolCategory).leftJoin(stack, eq(stack.typeId, stackToolCategory.id))
        .groupBy(stackToolCategory.id).orderBy(asc(stackToolCategory.sortOrder)),
      db.select({ id: stack.id, name: stack.name, n: count() })
        .from(projectStack).innerJoin(stack, eq(projectStack.stackId, stack.id))
        .groupBy(stack.id).orderBy(desc(count()), asc(stack.name)).limit(5),
      db.select({
        id: projects.id,
        title: projects.name,
        at: sql<number>`coalesce(${projects.updatedAt}, ${projects.createdAt})`.mapWith(Number)
      }).from(projects).orderBy(desc(sql`coalesce(${projects.updatedAt}, ${projects.createdAt})`)).limit(5),
      db.select({
        id: blog.id,
        title: blog.name,
        at: sql<number>`coalesce(${blog.updatedAt}, ${blog.createdAt})`.mapWith(Number)
      }).from(blog).orderBy(desc(sql`coalesce(${blog.updatedAt}, ${blog.createdAt})`)).limit(5)
    ])

    const byStatus = (status: string) =>
      projectGroups.filter((row) => row.status === status).reduce((sum, row) => sum + row.n, 0)

    const posts = { total: postRows.length, published: 0, draft: 0, scheduled: 0 }
    for (const row of postRows) posts[effectiveStatus(row, now)]++

    const recent = [
      ...recentProjects.map((row) => ({ id: row.id, kind: 'project' as const, title: row.title, at: row.at })),
      ...recentPosts.map((row) => ({ id: row.id, kind: 'post' as const, title: row.title, at: row.at }))
    ]
      .sort((a, b) => b.at - a.at)
      .slice(0, 6)
      .map(({ at, ...rest }) => ({ ...rest, updatedAt: new Date(at * 1000).toISOString() }))

    return {
      projects: {
        total: projectGroups.reduce((sum, row) => sum + row.n, 0),
        published: byStatus('published'),
        draft: byStatus('draft'),
        archived: byStatus('archived'),
        featured: projectGroups.filter((row) => row.featured).reduce((sum, row) => sum + row.n, 0)
      },
      posts,
      technologies: {
        total: toolGroups.reduce((sum, row) => sum + row.n, 0),
        visible: toolGroups.filter((row) => row.visible).reduce((sum, row) => sum + row.n, 0)
      },
      projectsByType: typeCounts.filter((row) => row.n > 0).map((row) => ({ name: row.name, count: row.n })),
      technologiesByCategory: categoryCounts.map((row) => ({ name: row.name, count: row.n })),
      topTechnologies: topTools.map((row) => ({ id: row.id, name: row.name, count: row.n })),
      recentlyUpdated: recent
    }
  }
}

export const statsService = new StatsService()
