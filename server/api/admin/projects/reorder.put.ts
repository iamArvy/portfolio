import { projectService } from '~~/server/domains/project/services/project.service'
import { reorderSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const { orderedIds } = await parseBody(event, reorderSchema)
    await projectService.reorder(orderedIds)
    return { ok: true }
  })
)
