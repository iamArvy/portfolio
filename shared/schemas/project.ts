import * as z from 'zod'
import { PROJECT_STATUSES } from '../constants/console'
import { assetUrlField, idSchema, isoDate, listQuerySchema, queryBoolean, slugField, urlField } from './common'

/** Everything the API accepts for a project. */
export const projectInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  slug: slugField,
  description: z.string().trim().max(500),
  content: z.string().max(200_000),
  typeId: idSchema.nullable(),
  coverUrl: assetUrlField,
  gallery: z.array(z.string().trim().min(1).max(2048)).max(30),
  technologyIds: z.array(idSchema).max(40),
  githubUrl: urlField,
  liveUrl: urlField,
  featured: z.boolean(),
  rating: z.number().int().min(0).max(5),
  order: z.number().int().min(0),
  seoTitle: z.string().trim().max(120),
  seoDescription: z.string().trim().max(300),
  status: z.enum(PROJECT_STATUSES),
  publishedAt: isoDate.nullable(),
})

/** Fields the editor form edits (order and publishedAt are managed by the API). */
export const projectFormSchema = projectInputSchema.omit({ order: true, publishedAt: true })

export const projectCreateSchema = projectInputSchema.partial().required({ title: true })
export const projectUpdateSchema = projectInputSchema.partial().extend({
  changeDescription: z.string().trim().max(200).optional(),
})
export const projectStatusSchema = z.object({ status: z.enum(PROJECT_STATUSES) })

export const projectListQuerySchema = listQuerySchema.extend({
  status: z.enum([...PROJECT_STATUSES, 'all']).default('all'),
  featured: queryBoolean.optional(),
  typeId: idSchema.optional(),
  technologyId: idSchema.optional(),
})

export const publicProjectQuerySchema = z.object({
  featured: queryBoolean.optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
})

export const projectTypeCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>
export type ProjectCreateBody = z.infer<typeof projectCreateSchema>
export type ProjectUpdateBody = z.infer<typeof projectUpdateSchema>

export type ProjectListQuery = z.infer<typeof projectListQuerySchema>
