import { notificationService } from '~~/server/domains/notification'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await notificationService.markRead(requireParam(event, 'id'))
    return { ok: true }
  })
)
