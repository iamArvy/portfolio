import { blogService } from '~~/server/domains/blog/blog.service'
import { postListQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await blogService.list(parseQuery(event, postListQuerySchema))
  })
)
