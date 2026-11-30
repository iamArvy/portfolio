import { and, desc, gte, lte, type SQL } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { activityEvents } from '~~/server/db/schema'
import type { ActivityEvent, ActivityEntity, ActivityType } from '~~/shared/types/console'

type ActivityRow = typeof activityEvents.$inferSelect

export const toActivityDto = (row: ActivityRow): ActivityEvent => ({
  id: row.id,
  type: row.type as ActivityType,
  entityType: row.entityType as ActivityEntity,
  entityId: row.entityId ?? null,
  description: row.description,
  link: row.link ?? null,
  createdAt: row.createdAt.toISOString()
})

class ActivityService {
  async list(params: { limit: number; since?: string; until?: string }): Promise<ActivityEvent[]> {
    const conditions: SQL[] = []
    if (params.since) conditions.push(gte(activityEvents.createdAt, new Date(params.since)))
    if (params.until) conditions.push(lte(activityEvents.createdAt, new Date(params.until)))

    const rows = await db
      .select()
      .from(activityEvents)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(activityEvents.createdAt))
      .limit(params.limit)

    return rows.map(toActivityDto)
  }
}

export const activityService = new ActivityService()
