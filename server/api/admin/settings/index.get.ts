import { settingsService } from '~~/server/domains/settings'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    return await settingsService.get()
  })
)
