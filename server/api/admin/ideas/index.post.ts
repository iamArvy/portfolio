import { ideaService } from '~~/server/domains/idea'
import { ideaCreateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const idea = await ideaService.create(await parseBody(event, ideaCreateSchema))
    setResponseStatus(event, 201)
    return idea
  })
)
