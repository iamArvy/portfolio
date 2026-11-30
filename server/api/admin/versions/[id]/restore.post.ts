import { versionService } from '~~/server/domains/version'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    await versionService.restore(requireParam(event, 'id'))
    return { ok: true }
  })
)
