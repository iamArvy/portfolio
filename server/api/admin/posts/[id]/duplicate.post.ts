import { blogService } from '~~/server/domains/blog/blog.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const post = await blogService.duplicate(requireParam(event, 'id'))
    setResponseStatus(event, 201)
    return post
  })
)
