import { projectService } from '~~/server/domains/project/services/project.service'
import { projectStatusSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    const { status } = await parseBody(event, projectStatusSchema)
    return await projectService.setStatus(id, status)
  })
)
