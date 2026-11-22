import { authService, loginSchema } from "~~/server/domains/auth"

export default defineEventHandler(async (event) => {
 
  return await handleApiRequest(async ()=> {
     const body = await readBody(event)
    const result = loginSchema.safeParse(body)

    if (!result.success) {
      throw new BadRequestException('Password is required')
    }

    return await authService.login(event, result.data);
  })
})