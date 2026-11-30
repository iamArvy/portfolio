import * as z from 'zod'
import { POST_STATUSES } from '../constants/console'
import { assetUrlField, isoDate, listQuerySchema, slugField } from './common'

export const postInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  slug: slugField,
  excerpt: z.string().trim().max(500),
  content: z.string().max(500_000),
  coverUrl: assetUrlField,
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  seoTitle: z.string().trim().max(120),
  seoDescription: z.string().trim().max(300),
  status: z.enum(POST_STATUSES),
  publishedAt: isoDate.nullable(),
  scheduledAt: isoDate.nullable(),
  readingTime: z.number().int().min(1).max(600),
})

/** Fields the editor form edits (dates are managed through status changes). */
export const postFormSchema = postInputSchema.omit({ publishedAt: true, scheduledAt: true, readingTime: true })

export const postCreateSchema = postInputSchema.partial().required({ title: true })
export const postUpdateSchema = postInputSchema.partial().extend({
  autosave: z.boolean().optional(),
  changeDescription: z.string().trim().max(200).optional(),
})
export const postStatusSchema = z.object({
  status: z.enum(POST_STATUSES),
  scheduledAt: isoDate.nullable().optional(),
})

export const postListQuerySchema = listQuerySchema.extend({
  status: z.enum([...POST_STATUSES, 'all']).default('all'),
  tag: z.string().trim().max(40).optional(),
})

export const publicPostQuerySchema = z.object({
  tag: z.string().trim().max(40).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
})

export type PostFormValues = z.infer<typeof postFormSchema>
export type PostCreateBody = z.infer<typeof postCreateSchema>
export type PostUpdateBody = z.infer<typeof postUpdateSchema>

export type PostListQuery = z.infer<typeof postListQuerySchema>
