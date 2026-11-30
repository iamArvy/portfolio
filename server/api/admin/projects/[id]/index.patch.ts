import { projectService } from '~~/server/domains/project/services/project.service'
import { projectUpdateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    return await projectService.update(id, await parseBody(event, projectUpdateSchema))
  })
)
