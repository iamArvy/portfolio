import { ideaService } from '~~/server/domains/idea'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await ideaService.remove(requireParam(event, 'id'))
    return { ok: true }
  })
)
