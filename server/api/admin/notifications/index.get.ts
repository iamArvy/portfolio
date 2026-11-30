import { notificationService } from '~~/server/domains/notification'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await notificationService.list()
  })
)
