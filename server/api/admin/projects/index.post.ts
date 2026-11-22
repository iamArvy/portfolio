import { createProjectSchema, projectService } from "~~/server/domains/project"
import { handleApiError } from "~~/server/utils/error-handler.util"

export default defineEventHandler(async (event) => {
  return await handleAuthenticatedApiRequest(event, async () => {

    const body = await readBody(event)

    const data = createProjectSchema.parse(body)

    return await projectService.create(data)
  })
})