import * as z from 'zod'

export const createStackToolSchema = z.object({
  name: z.string().min(1),

  description: z.string().optional(),
  
  icon: z.string().nullable().optional(),

  tags: z.array(z.string()).default([]),

  categoryId: z.uuid().optional()
})

export const updateStackToolSchema =
  createStackToolSchema.partial()

export type CreateStackToolDto =
  z.infer<typeof createStackToolSchema>

export type UpdateStackToolDto =
  z.infer<typeof updateStackToolSchema>