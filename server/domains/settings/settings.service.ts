import { db } from '@nuxthub/db'
import { siteSettings } from '~~/server/db/schema'
import { buildDefaultSettings } from '~~/server/db/seed/baseline'
import { nullIfEmpty } from '~~/server/utils/console.util'
import { recordActivity } from '~~/server/utils/activity.util'
import { recordVersion } from '~~/server/utils/version.util'
import { SETTINGS_SECTIONS } from '~~/shared/constants/console'
import type { SettingsSection, SiteSettings } from '~~/shared/types/console'

class SettingsService {
  /** Stored sections merged over defaults, so a missing/partial row never breaks the site. */
  async get(): Promise<SiteSettings> {
    const rows = await db.select().from(siteSettings)
    const stored = new Map(rows.map((row) => [row.section, row.value]))
    const defaults = buildDefaultSettings()

    const result: Record<string, unknown> = {}
    for (const section of SETTINGS_SECTIONS) {
      result[section] = { ...defaults[section], ...(stored.get(section) ?? {}) }
    }

    return result as unknown as SiteSettings
  }

  async update<K extends SettingsSection>(section: K, value: SiteSettings[K]): Promise<SiteSettings> {
    await this.write(section, value)

    await recordVersion('settings', section, value, `Updated ${section}`)
    await recordActivity({
      type: section === 'profile' ? 'profile.updated' : 'settings.updated',
      entityType: 'settings',
      entityId: section,
      description: section === 'profile' ? 'Updated profile' : `Updated ${section} settings`,
      link: `/console/website?tab=${section}`
    })

    return await this.get()
  }

  /** Used by version restore: writes without logging its own activity. */
  async restoreSection(section: SettingsSection, value: unknown, versionNumber: number) {
    await this.write(section, value as Record<string, unknown>)
    await recordVersion('settings', section, value, `Restored from v${versionNumber}`)
    return await this.get()
  }

  /** Drops a deleted project from the homepage's featured list. */
  async removeFeaturedProject(projectId: string) {
    const settings = await this.get()
    const ids = settings.homepage.featuredProjectIds

    if (!ids.includes(projectId)) return

    await this.write('homepage', {
      ...settings.homepage,
      featuredProjectIds: ids.filter((id) => id !== projectId)
    })
  }

  private async write(section: SettingsSection, value: Record<string, unknown>) {
    const normalised = this.normalise(section, value)

    await db
      .insert(siteSettings)
      .values({ section, value: normalised })
      .onConflictDoUpdate({
        target: siteSettings.section,
        set: { value: normalised, updatedAt: new Date() }
      })
  }

  private normalise(section: SettingsSection, value: Record<string, unknown>) {
    const next = { ...value }

    // Empty strings in nullable URL fields are stored as null.
    const nullable: Partial<Record<SettingsSection, string[]>> = {
      profile: ['photoUrl', 'resumeUrl'],
      seo: ['ogImageUrl']
    }

    for (const key of nullable[section] ?? []) {
      if (key in next) next[key] = nullIfEmpty(next[key] as string | null) ?? null
    }

    return next
  }
}

export const settingsService = new SettingsService()
