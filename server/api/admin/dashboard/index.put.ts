import { dashboardService } from '~~/server/domains/dashboard'
import { dashboardPrefsSchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await dashboardService.save(await parseBody(event, dashboardPrefsSchema))
  })
)
