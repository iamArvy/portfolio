import { blogService } from '~~/server/domains/blog/blog.service'
import { postUpdateSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    return await blogService.update(id, await parseBody(event, postUpdateSchema))
  })
)
