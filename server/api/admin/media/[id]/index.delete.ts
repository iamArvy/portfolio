import { mediaService } from '~~/server/domains/media'
import { mediaDeleteQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    const { force } = parseQuery(event, mediaDeleteQuerySchema)
    await mediaService.remove(id, { force })
    return { ok: true }
  })
)
