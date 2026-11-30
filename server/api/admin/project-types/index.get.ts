import { projectTypeService } from '~~/server/domains/project/services/project-type.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await projectTypeService.list()
  })
)
