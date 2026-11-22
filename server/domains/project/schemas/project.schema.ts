import * as z from 'zod'

export const createProjectSchema = z.object({
  name: z.string().min(1),

  description: z.string().optional(),
  content: z.string().optional(),

  image: z.string().nullable().optional(),

  gallery: z.array(z.string()).default([]),

  liveUrl: z.string().url().nullable().optional(),
  repositoryUrl: z.string().url().nullable().optional(),

  typeId: z.string().nullable().optional(),
  stackIds: z.array(z.string()).default([]),

  rating: z.number().int().min(0).max(5).optional(),

  featured: z.boolean().default(false)
})

export const updateProjectSchema =
  createProjectSchema.partial()

export type CreateProjectDto =
  z.infer<typeof createProjectSchema>

export type UpdateProjectDto =
  z.infer<typeof updateProjectSchema>