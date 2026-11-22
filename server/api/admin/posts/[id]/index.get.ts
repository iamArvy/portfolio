import { blogService } from "~~/server/domains/blog"

export default defineEventHandler(async (event) => {

  return await handleAuthenticatedApiRequest(event, async() => {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw new BadRequestException('Post ID is required')
    }

    return await blogService.getById(id)
  })
})