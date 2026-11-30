import { stackToolService } from '~~/server/domains/stack/services/tool.service'

export default defineEventHandler((event) =>
  handleApiRequest(async () => {
    setPublicCache(event)
    return await stackToolService.listPublicToolkit()
  })
)
