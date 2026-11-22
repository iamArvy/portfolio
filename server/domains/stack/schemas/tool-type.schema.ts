import * as z from 'zod'

export const createStackToolCategorySchema = z.object({
  name: z.string().min(1),

  description: z.string().optional(),
  
  icon: z.string().nullable().optional(),

  tags: z.array(z.string()).default([]),

  typeId: z.uuid().optional()
})

export const updateStackToolCategorySchema =
  createStackToolCategorySchema.partial()

export type CreateStackToolCategoryDto =
  z.infer<typeof createStackToolCategorySchema>

export type UpdateStackToolCategoryDto =
  z.infer<typeof updateStackToolCategorySchema>