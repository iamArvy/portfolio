import * as z from 'zod'
import { listQuerySchema, queryBoolean } from './common'

export const mediaUpdateSchema = z.object({
  alt: z.string().trim().max(300).optional(),
  filename: z.string().trim().min(1, 'Filename is required').max(200).optional(),
})

export const mediaListQuerySchema = listQuerySchema.extend({
  type: z.enum(['image', 'document', 'all']).default('all'),
})

export const mediaDeleteQuerySchema = z.object({ force: queryBoolean.optional() })

/** Non-file multipart fields sent with an upload (dimensions are measured in the browser). */
export const mediaUploadFieldsSchema = z.object({
  alt: z.string().trim().max(300).optional(),
  width: z.coerce.number().int().min(1).max(20000).optional(),
  height: z.coerce.number().int().min(1).max(20000).optional(),
})

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>
