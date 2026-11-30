import { projectService } from '~~/server/domains/project/services/project.service'
import { projectCreateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const body = await parseBody(event, projectCreateSchema)
    const project = await projectService.create(body)
    setResponseStatus(event, 201)
    return project
  })
)
