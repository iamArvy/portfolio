import { settingsService } from '~~/server/domains/settings'

export default defineEventHandler((event) =>
  handleApiRequest(async () => {
    setPublicCache(event)
    return await settingsService.get()
  })
)
