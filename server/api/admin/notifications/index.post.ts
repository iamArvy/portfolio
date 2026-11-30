import { notificationService } from '~~/server/domains/notification'
import { notificationInputSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const notification = await notificationService.push(await parseBody(event, notificationInputSchema))
    setResponseStatus(event, 201)
    return notification
  })
)
