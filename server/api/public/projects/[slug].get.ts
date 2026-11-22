import { projectService } from "~~/server/domains/project"
import { BadRequestException } from "~~/server/utils/exceptions"

export default defineEventHandler(async (event) => {
  return handleApiRequest(async () => {
    const slug = getRouterParam(event, 'slug')
    if (!slug) {
      throw new BadRequestException('Project slug is required')
    }

    return await projectService.getBySlug(slug)
  })
})