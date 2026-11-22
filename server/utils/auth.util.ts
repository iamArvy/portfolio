import type { H3Event } from 'h3'

export async function requireAuth(event: H3Event) {
  const { user } = await requireUserSession(event)

  return user
}