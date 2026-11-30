import { statsService } from '~~/server/domains/stats'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await statsService.overview()
  })
)
