import { mediaService } from '~~/server/domains/media'
import { mediaUpdateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    return await mediaService.update(id, await parseBody(event, mediaUpdateSchema))
  })
)
