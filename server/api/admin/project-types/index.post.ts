import { projectTypeService } from '~~/server/domains/project/services/project-type.service'
import { projectTypeCreateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const { name } = await parseBody(event, projectTypeCreateSchema)
    const type = await projectTypeService.create(name)
    setResponseStatus(event, 201)
    return type
  })
)
