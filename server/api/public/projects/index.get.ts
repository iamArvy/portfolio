import { projectService } from '~~/server/domains/project/services/project.service'
import { publicProjectQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleApiRequest(async () => {
    setPublicCache(event)
    return await projectService.listPublic(parseQuery(event, publicProjectQuerySchema))
  })
)
