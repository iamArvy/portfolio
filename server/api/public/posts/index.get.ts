import { blogService } from "~~/server/domains/blog"

export default defineEventHandler(async (event) => {
   return handleApiRequest(async () => {  
      return await blogService.list()
    })
})