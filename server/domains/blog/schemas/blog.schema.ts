import * as z from 'zod'

export const createPostSchema = z.object({
  name: z.string().min(1),

  description: z.string().optional(),
  content: z.string(),

  image: z.string().nullable().optional(),

  tags: z.array(z.string()).default([]),
})

export const updatePostSchema =
  createPostSchema.partial()

export type CreatePostDto =
  z.infer<typeof createPostSchema>

export type UpdatePostDto =
  z.infer<typeof updatePostSchema>