import { projectService } from "~~/server/domains/project"
import { BadRequestException } from "~~/server/utils/exceptions"

export default defineEventHandler(async (event) => {
  return await handleAuthenticatedApiRequest(event, async () => {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw new BadRequestException('Project ID is required')
    }

    return await projectService.getById(id)
  })
})