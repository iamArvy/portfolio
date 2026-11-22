import { blogService } from "~~/server/domains/blog"

export default defineEventHandler(async (event) => {
  return handleAuthenticatedApiRequest(event, async () => {
    return await blogService.list()
  })
})