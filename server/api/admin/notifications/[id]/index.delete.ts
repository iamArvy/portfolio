import { notificationService } from '~~/server/domains/notification'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await notificationService.remove(requireParam(event, 'id'))
    return { ok: true }
  })
)
