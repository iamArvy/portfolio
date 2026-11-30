import { ideaService } from '~~/server/domains/idea'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await ideaService.list()
  })
)
