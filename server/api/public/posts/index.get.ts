import { blogService } from '~~/server/domains/blog/blog.service'
import { publicPostQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleApiRequest(async () => {
    setPublicCache(event)
    return await blogService.listPublic(parseQuery(event, publicPostQuerySchema))
  })
)
