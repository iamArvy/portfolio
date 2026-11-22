import { projectService } from "~~/server/domains/project"
import { handleApiError } from "~~/server/utils/error-handler.util"

export default defineEventHandler(async () => {
  try {
    return await projectService.list()
  } catch (error) {
    handleApiError(error)
  }
})