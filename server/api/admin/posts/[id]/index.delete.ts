import { blogService } from '~~/server/domains/blog/blog.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await blogService.remove(requireParam(event, 'id'))
    return { ok: true }
  })
)
