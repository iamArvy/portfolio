import { seedFromContent } from '~~/server/db/seed/content'

/**
 * One-off, idempotent import of content/*.md plus baseline console data.
 * Existing rows (matched by slug) are never overwritten.
 */
export default defineEventHandler(async (event) => {
  return await handleAuthenticatedApiRequest(event, async () => {
    return await seedFromContent(event)
  })
})
