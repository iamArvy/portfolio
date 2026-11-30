import { mediaService } from '~~/server/domains/media'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await mediaService.usage(requireParam(event, 'id'))
  })
)
