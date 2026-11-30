import { projectService } from '~~/server/domains/project/services/project.service'

export default defineEventHandler((event) =>
  handleApiRequest(async () => {
    setPublicCache(event)
    return await projectService.getPublicBySlug(requireParam(event, 'slug'))
  })
)
