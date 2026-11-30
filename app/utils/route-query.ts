import { SETTINGS_SECTIONS } from '~~/shared/constants/console'
import type { SettingsSection } from '~~/shared/types/console'

/** True for `?new`, `?new=1` and `?new=true` (the console's "open the create dialog" flag). */
export function queryFlag(value: unknown) {
  const raw = Array.isArray(value) ? value[0] : value
  return raw === '' || raw === '1' || raw === 'true' || raw === null
}

/** Validates `?tab=` on /console/website; falls back to the first section. */
export function parseSettingsTab(value: unknown): SettingsSection {
  const raw = Array.isArray(value) ? value[0] : value
  return (SETTINGS_SECTIONS as readonly string[]).includes(raw as string)
    ? (raw as SettingsSection)
    : 'profile'
}
