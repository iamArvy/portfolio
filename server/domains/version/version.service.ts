import { eq } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { contentVersions } from '~~/server/db/schema'
import { NotFoundException } from '~~/server/utils/exceptions'
import { recordActivity } from '~~/server/utils/activity.util'
import { listVersionRows } from '~~/server/utils/version.util'
import type {
  BlogPost, ContentVersion, Project, SettingsSection, VersionEntity,
} from '~~/shared/types/console'
import { blogService } from '../blog/blog.service'
import { projectService } from '../project/services/project.service'
import { settingsService } from '../settings/settings.service'

const toDto = (row: typeof contentVersions.$inferSelect): ContentVersion => ({
  id: row.id,
  entityType: row.entityType,
  entityId: row.entityId,
  version: row.version,
  snapshot: row.snapshot,
  changeDescription: row.changeDescription,
  author: row.author,
  createdAt: row.createdAt.toISOString()
})

class VersionService {
  async list(entityType: VersionEntity, entityId: string): Promise<ContentVersion[]> {
    const rows = await listVersionRows(entityType, entityId)
    return rows.map(toDto)
  }

  async restore(versionId: string) {
    const [row] = await db.select().from(contentVersions).where(eq(contentVersions.id, versionId)).limit(1)
    if (!row) throw new NotFoundException('Version not found')

    switch (row.entityType) {
      case 'project':
        await projectService.restoreSnapshot(row.entityId, row.snapshot as Project, row.version)
        break
      case 'post':
        await blogService.restoreSnapshot(row.entityId, row.snapshot as BlogPost, row.version)
        break
      case 'settings':
        await settingsService.restoreSection(row.entityId as SettingsSection, row.snapshot, row.version)
        break
    }

    await recordActivity({
      type: 'version.restored',
      entityType: row.entityType === 'settings' ? 'settings' : row.entityType,
      entityId: row.entityId,
      description: `Restored ${row.entityType} to version ${row.version}`,
      link: this.linkFor(row.entityType, row.entityId)
    })
  }

  private linkFor(entityType: VersionEntity, entityId: string) {
    if (entityType === 'project') return `/console/projects/${entityId}`
    if (entityType === 'post') return `/console/blog/${entityId}`
    return `/console/website?tab=${entityId}`
  }
}

export const versionService = new VersionService()
