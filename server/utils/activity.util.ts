import { db } from '@nuxthub/db'
import { activityEvents } from '~~/server/db/schema'
import type { ActivityEntity, ActivityType } from '~~/shared/types/console'

interface ActivityInput {
  type: ActivityType
  entityType: ActivityEntity
  entityId?: string | null
  description: string
  link?: string | null
}

/** Best-effort: an activity-log failure must never fail the request that caused it. */
export async function recordActivity(input: ActivityInput) {
  try {
    await db.insert(activityEvents).values({
      type: input.type,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      description: input.description,
      link: input.link ?? null
    })
  } catch (error) {
    console.error('[activity] failed to record event', error)
  }
}
