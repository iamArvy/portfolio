import { stackToolService } from '~~/server/domains/stack/services/tool.service'
import * as z from 'zod'

export default defineEventHandler((event) =>
  handleAuthenticatedApiRequest(event, async () => {
    const id = requireParam(event, 'id')
    const { detach } = parseQuery(event, z.object({ detach: z.enum(['true', 'false']).transform((v) => v === 'true').optional() }))
    await stackToolService.remove(id, { detach })
    return { ok: true }
  })
)
