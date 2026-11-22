import { blogService, createPostSchema } from "~~/server/domains/blog"

export default defineEventHandler(async (event) => {
  return handleAuthenticatedApiRequest(event, async () => {
    const body = await readBody(event)

    const data = createPostSchema.parse(body)

    return await blogService.create(data)
  })
})