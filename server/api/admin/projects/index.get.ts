import { projectService } from "~~/server/domains/project"

export default defineEventHandler(async (event) => {
  return await handleAuthenticatedApiRequest(event, async () => {
    return await projectService.list()
  })
})