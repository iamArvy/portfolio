import { projectService } from '~~/server/domains/project/services/project.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await projectService.get(requireParam(event, 'id'))
  })
)
