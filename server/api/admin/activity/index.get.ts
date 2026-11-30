import { activityService } from '~~/server/domains/activity'
import { activityQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await activityService.list(parseQuery(event, activityQuerySchema))
  })
)
