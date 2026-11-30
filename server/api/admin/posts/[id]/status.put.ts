import { blogService } from '~~/server/domains/blog/blog.service'
import { postStatusSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    const { status, scheduledAt } = await parseBody(event, postStatusSchema)
    return await blogService.setStatus(id, status, scheduledAt)
  })
)
