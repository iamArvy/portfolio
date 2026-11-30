import * as z from 'zod'
import { VERSION_ENTITIES } from '../constants/console'
import { idSchema, isoDate } from './common'

export const activityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(50),
  since: isoDate.optional(),
  until: isoDate.optional(),
})

export const versionQuerySchema = z.object({
  entityType: z.enum(VERSION_ENTITIES),
  entityId: idSchema,
})
