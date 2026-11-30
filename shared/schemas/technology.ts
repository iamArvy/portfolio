import * as z from 'zod'
import { TECH_CATEGORIES } from '../constants/console'
import { urlField } from './common'

export const technologyInputSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  category: z.enum(TECH_CATEGORIES),
  description: z.string().trim().max(200),
  /** Iconify id (e.g. "logos:vue") or image URL. '' clears it. */
  icon: z.string().trim().max(2048).nullable(),
  websiteUrl: urlField,
  visible: z.boolean(),
  featured: z.boolean(),
  order: z.number().int().min(0),
})

export const technologyFormSchema = technologyInputSchema.pick({
  name: true, category: true, description: true, icon: true, websiteUrl: true,
})

export const technologyCreateSchema = technologyInputSchema.partial().required({ name: true })
export const technologyUpdateSchema = technologyInputSchema.partial()

export type TechnologyFormValues = z.infer<typeof technologyFormSchema>

export type TechnologyCreateInput = z.infer<typeof technologyCreateSchema>
export type TechnologyUpdateInput = z.infer<typeof technologyUpdateSchema>
