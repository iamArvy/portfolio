import { blogService } from '~~/server/domains/blog/blog.service'

export default defineEventHandler((event) =>
  handleApiRequest(async () => {
    setPublicCache(event)
    return await blogService.getPublicBySlug(requireParam(event, 'slug'))
  })
)
