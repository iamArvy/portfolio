import { versionService } from '~~/server/domains/version'
import { versionQuerySchema } from '~~/shared/schemas'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const { entityType, entityId } = parseQuery(event, versionQuerySchema)
    return await versionService.list(entityType, entityId)
  })
)
