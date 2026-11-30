import { blogService } from '~~/server/domains/blog/blog.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await blogService.get(requireParam(event, 'id'))
  })
)
