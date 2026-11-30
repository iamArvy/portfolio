import { dashboardService } from '~~/server/domains/dashboard'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await dashboardService.reset()
  })
)
