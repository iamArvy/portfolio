import { desc, eq } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { notifications } from '~~/server/db/schema'
import { NotFoundException } from '~~/server/utils/exceptions'
import type { AppNotification } from '~~/shared/types/console'

const toDto = (row: typeof notifications.$inferSelect): AppNotification => ({
  id: row.id,
  type: row.type,
  title: row.title,
  body: row.body,
  link: row.link ?? null,
  read: row.read,
  createdAt: row.createdAt.toISOString()
})

class NotificationService {
  async list(): Promise<AppNotification[]> {
    const rows = await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(100)
    return rows.map(toDto)
  }

  async push(input: Pick<AppNotification, 'type' | 'title' | 'body' | 'link'>): Promise<AppNotification> {
    const [row] = await db.insert(notifications).values(input).returning()
    return toDto(row!)
  }

  async markRead(id: string) {
    const [row] = await db.update(notifications).set({ read: true }).where(eq(notifications.id, id)).returning({ id: notifications.id })
    if (!row) throw new NotFoundException('Notification not found')
  }

  async markAllRead() {
    await db.update(notifications).set({ read: true }).where(eq(notifications.read, false))
  }

  async remove(id: string) {
    const [row] = await db.delete(notifications).where(eq(notifications.id, id)).returning({ id: notifications.id })
    if (!row) throw new NotFoundException('Notification not found')
  }
}

export const notificationService = new NotificationService()
