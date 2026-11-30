import { ideaService } from '~~/server/domains/idea'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const project = await ideaService.convertToProject(requireParam(event, 'id'))
    setResponseStatus(event, 201)
    return project
  })
)
