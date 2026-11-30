import { blogService } from '~~/server/domains/blog/blog.service'
import { postCreateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const post = await blogService.create(await parseBody(event, postCreateSchema))
    setResponseStatus(event, 201)
    return post
  })
)
