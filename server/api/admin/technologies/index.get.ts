import { stackToolService } from '~~/server/domains/stack/services/tool.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await stackToolService.list()
  })
)
