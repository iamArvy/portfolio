import { eq } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { dashboardPrefs } from '~~/server/db/schema'
import { DEFAULT_DASHBOARD } from '~~/server/db/seed/baseline'
import type { DashboardPrefs } from '~~/shared/types/console'

const ID = 'default'

class DashboardService {
  async get(): Promise<DashboardPrefs> {
    const [row] = await db.select().from(dashboardPrefs).where(eq(dashboardPrefs.id, ID)).limit(1)
    return { ...(DEFAULT_DASHBOARD as unknown as DashboardPrefs), ...(row?.value as Partial<DashboardPrefs> | undefined) }
  }

  async save(prefs: DashboardPrefs): Promise<DashboardPrefs> {
    await this.write(prefs as unknown as Record<string, unknown>)
    return await this.get()
  }

  async reset(): Promise<DashboardPrefs> {
    await this.write(DEFAULT_DASHBOARD)
    return await this.get()
  }

  private async write(value: Record<string, unknown>) {
    await db
      .insert(dashboardPrefs)
      .values({ id: ID, value })
      .onConflictDoUpdate({ target: dashboardPrefs.id, set: { value, updatedAt: new Date() } })
  }
}

export const dashboardService = new DashboardService()
