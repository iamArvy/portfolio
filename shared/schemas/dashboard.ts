import * as z from 'zod'
import { WIDGET_KINDS, WIDGET_SIZES } from '../constants/console'

const minutes = z.number().int().min(1).max(180)

export const dashboardPrefsSchema = z.object({
  widgets: z.array(z.object({
    id: z.enum(WIDGET_KINDS),
    visible: z.boolean(),
    size: z.enum(WIDGET_SIZES),
  })).max(WIDGET_KINDS.length),
  timezones: z.array(z.string().trim().min(1).max(60)).max(12),
  timer: z.object({ focus: minutes, shortBreak: minutes, longBreak: minutes }),
  notes: z.string().max(20_000),
  sidebarCollapsed: z.boolean(),
})
