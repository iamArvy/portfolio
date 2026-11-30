import { and, desc, eq, lte, max } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { contentVersions } from '~~/server/db/schema'
import type { VersionEntity } from '~~/shared/types/console'

const KEEP_VERSIONS = 50

/** Stores a snapshot as the next version of an entity. Best-effort, never fails the caller. */
export async function recordVersion(
  entityType: VersionEntity,
  entityId: string,
  snapshot: unknown,
  changeDescription = '',
  author = 'admin'
) {
  try {
    const [latest] = await db
      .select({ value: max(contentVersions.version) })
      .from(contentVersions)
      .where(and(eq(contentVersions.entityType, entityType), eq(contentVersions.entityId, entityId)))

    const version = (latest?.value ?? 0) + 1

    await db.insert(contentVersions).values({
      entityType,
      entityId,
      version,
      snapshot,
      changeDescription,
      author
    })

    if (version > KEEP_VERSIONS) {
      await db.delete(contentVersions).where(and(
        eq(contentVersions.entityType, entityType),
        eq(contentVersions.entityId, entityId),
        lte(contentVersions.version, version - KEEP_VERSIONS)
      ))
    }

    return version
  } catch (error) {
    console.error('[versions] failed to record version', error)
    return null
  }
}

export async function deleteVersions(entityType: VersionEntity, entityId: string) {
  await db.delete(contentVersions).where(and(
    eq(contentVersions.entityType, entityType),
    eq(contentVersions.entityId, entityId)
  ))
}

export async function listVersionRows(entityType: VersionEntity, entityId: string) {
  return await db
    .select()
    .from(contentVersions)
    .where(and(eq(contentVersions.entityType, entityType), eq(contentVersions.entityId, entityId)))
    .orderBy(desc(contentVersions.version))
}
