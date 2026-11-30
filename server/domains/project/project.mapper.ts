import type { projects } from '~~/server/db/schema'
import type { Project } from '~~/shared/types/console'
import { toIso } from '~~/server/utils/console.util'

type ProjectRow = typeof projects.$inferSelect

export function toProjectDto(row: ProjectRow, technologyIds: string[] = []): Project {
  return {
    id: row.id,
    title: row.name,
    slug: row.slug,
    description: row.description ?? '',
    content: row.content ?? '',
    typeId: row.typeId ?? null,
    coverUrl: row.image ?? null,
    gallery: row.gallery ?? [],
    technologyIds,
    githubUrl: row.repositoryUrl ?? null,
    liveUrl: row.liveUrl ?? null,
    featured: row.featured,
    rating: row.rating ?? 0,
    order: row.sortOrder,
    seoTitle: row.seoTitle ?? '',
    seoDescription: row.seoDescription ?? '',
    status: row.status,
    publishedAt: toIso(row.publishedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: (row.updatedAt ?? row.createdAt).toISOString()
  }
}
