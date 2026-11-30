import { projectService } from '~~/server/domains/project/services/project.service'
import { projectListQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await projectService.list(parseQuery(event, projectListQuerySchema))
  })
)
