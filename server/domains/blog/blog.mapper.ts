import type { blog } from '~~/server/db/schema'
import type { BlogPost, PostStatus } from '~~/shared/types/console'
import { toIso } from '~~/server/utils/console.util'

type PostRow = typeof blog.$inferSelect

/** A scheduled post whose time has passed is published (no cron needed). */
export function effectiveStatus(row: Pick<PostRow, 'status' | 'scheduledAt'>, now = new Date()): PostStatus {
  if (row.status === 'scheduled' && row.scheduledAt && row.scheduledAt <= now) return 'published'
  return row.status
}

export function toPostDto(row: PostRow, now = new Date()): BlogPost {
  const status = effectiveStatus(row, now)
  const becameDue = status !== row.status

  return {
    id: row.id,
    title: row.name,
    slug: row.slug,
    excerpt: row.description ?? '',
    content: row.content ?? '',
    coverUrl: row.image ?? null,
    tags: row.tags ?? [],
    seoTitle: row.seoTitle ?? '',
    seoDescription: row.seoDescription ?? '',
    status,
    publishedAt: toIso(becameDue ? row.scheduledAt : row.publishedAt),
    scheduledAt: becameDue ? null : toIso(row.scheduledAt),
    readingTime: row.readingMinutes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: (row.updatedAt ?? row.createdAt).toISOString()
  }
}
