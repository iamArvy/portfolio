import * as z from 'zod'

export const idSchema = z.string().min(1, 'ID is required')

/** Lowercase letters, numbers and hyphens. Empty string means "generate from title". */
export const slugField = z
  .string()
  .trim()
  .max(120)
  .regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens')

/** '' (cleared field) or a valid absolute URL. Services normalise '' to null. */
export const urlField = z.union([z.literal(''), z.url('Enter a valid URL')]).nullable()

/** Absolute URL or an app-relative path such as /media/uploads/x.png */
export const assetUrlField = z.string().trim().max(2048).nullable()

export const isoDate = z.iso.datetime({ offset: true })

export const listQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(1000).default(12),
  sort: z.string().max(40).optional(),
  direction: z.enum(['asc', 'desc']).optional(),
})

/** Query-string boolean: "true" | "false" */
export const queryBoolean = z.enum(['true', 'false']).transform((v) => v === 'true')

export const reorderSchema = z.object({
  orderedIds: z.array(idSchema).min(1).max(1000),
})
