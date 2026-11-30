import { ideaService } from '~~/server/domains/idea'
import { ideaUpdateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    return await ideaService.update(id, await parseBody(event, ideaUpdateSchema))
  })
)
