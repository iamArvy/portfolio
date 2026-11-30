import { ideaService } from '~~/server/domains/idea'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const post = await ideaService.convertToPost(requireParam(event, 'id'))
    setResponseStatus(event, 201)
    return post
  })
)
