import { projectService } from '~~/server/domains/project/services/project.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const project = await projectService.duplicate(requireParam(event, 'id'))
    setResponseStatus(event, 201)
    return project
  })
)
