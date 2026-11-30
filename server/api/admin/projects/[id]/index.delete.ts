import { projectService } from '~~/server/domains/project/services/project.service'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await projectService.remove(requireParam(event, 'id'))
    return { ok: true }
  })
)
