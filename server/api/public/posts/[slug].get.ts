import { blogService } from "~~/server/domains/blog"

export default defineEventHandler(async (event) => {
  return handleApiRequest(async () => {  
    const slug = getRouterParam(event, 'slug')

    if (!slug) {
      throw new BadRequestException('Post slug is required')
    }

    return await blogService.getBySlug(slug)
  })
})