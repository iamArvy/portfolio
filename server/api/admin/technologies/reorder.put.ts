import { stackToolService } from '~~/server/domains/stack/services/tool.service'
import { reorderSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const { orderedIds } = await parseBody(event, reorderSchema)
    await stackToolService.reorder(orderedIds)
    return { ok: true }
  })
)
