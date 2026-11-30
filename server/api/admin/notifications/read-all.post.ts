import { notificationService } from '~~/server/domains/notification'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await notificationService.markAllRead()
    return { ok: true }
  })
)
