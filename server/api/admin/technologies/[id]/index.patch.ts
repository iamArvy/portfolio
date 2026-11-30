import { stackToolService } from '~~/server/domains/stack/services/tool.service'
import { technologyUpdateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    return await stackToolService.update(id, await parseBody(event, technologyUpdateSchema))
  })
)
