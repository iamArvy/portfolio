import { exportService } from '~~/server/domains/export'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const data = await exportService.exportAll()
    const day = new Date().toISOString().slice(0, 10)
    setResponseHeader(event, 'Content-Disposition', `attachment; filename="arvy-export-${day}.json"`)
    return data
  })
)
