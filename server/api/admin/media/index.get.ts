import { mediaService } from '~~/server/domains/media'
import { mediaListQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await mediaService.list(parseQuery(event, mediaListQuerySchema))
  })
)
