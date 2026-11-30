import { stackToolService } from '~~/server/domains/stack/services/tool.service'
import { technologyCreateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const technology = await stackToolService.create(await parseBody(event, technologyCreateSchema))
    setResponseStatus(event, 201)
    return technology
  })
)
