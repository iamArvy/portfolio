import { desc } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { activityEvents } from '~~/server/db/schema'
import { toActivityDto } from '../activity/activity.service'
import { blogService } from '../blog/blog.service'
import { dashboardService } from '../dashboard/dashboard.service'
import { ideaService } from '../idea/idea.service'
import { mediaService } from '../media/media.service'
import { notificationService } from '../notification/notification.service'
import { projectService } from '../project/services/project.service'
import { projectTypeService } from '../project/services/project-type.service'
import { settingsService } from '../settings/settings.service'
import { stackToolService } from '../stack/services/tool.service'

class ExportService {
  /** Full JSON snapshot of the console's content (media files themselves stay in the blob store). */
  async exportAll(): Promise<Record<string, unknown>> {
    const [
      projects, projectTypes, technologies, posts, settings, media, ideas, notifications, dashboard, activityRows,
    ] = await Promise.all([
      projectService.all(),
      projectTypeService.list(),
      stackToolService.list(),
      blogService.all(),
      settingsService.get(),
      mediaService.all(),
      ideaService.list(),
      notificationService.list(),
      dashboardService.get(),
      db.select().from(activityEvents).orderBy(desc(activityEvents.createdAt)).limit(500)
    ])

    return {
      exportedAt: new Date().toISOString(),
      version: 1,
      projects,
      projectTypes,
      technologies,
      posts,
      settings,
      media,
      ideas,
      notifications,
      dashboard,
      activity: activityRows.map(toActivityDto)
    }
  }
}

export const exportService = new ExportService()
