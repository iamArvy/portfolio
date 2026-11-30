import * as z from 'zod'
import { IDEA_CATEGORIES, IDEA_PRIORITIES, IDEA_STATUSES } from '../constants/console'

export const ideaInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  description: z.string().max(5000),
  category: z.enum(IDEA_CATEGORIES),
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  priority: z.enum(IDEA_PRIORITIES),
  status: z.enum(IDEA_STATUSES),
  pinned: z.boolean(),
})

export const ideaFormSchema = ideaInputSchema
export const ideaCreateSchema = ideaInputSchema.partial().required({ title: true })
export const ideaUpdateSchema = ideaInputSchema.partial()

export type IdeaFormValues = z.infer<typeof ideaFormSchema>

export type IdeaCreateBody = z.infer<typeof ideaCreateSchema>
export type IdeaUpdateBody = z.infer<typeof ideaUpdateSchema>
