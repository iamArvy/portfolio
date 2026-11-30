import * as z from 'zod'
import { NOTIFICATION_TYPES } from '../constants/console'

export const notificationInputSchema = z.object({
  type: z.enum(NOTIFICATION_TYPES).default('info'),
  title: z.string().trim().min(1, 'Title is required').max(160),
  body: z.string().trim().max(1000).default(''),
  link: z.string().trim().max(2048).nullable().default(null),
})
