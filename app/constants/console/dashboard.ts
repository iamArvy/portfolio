export const COMMON_TIMEZONES = [
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'Asia/Dubai',
  'Europe/London',
  'Africa/Lagos',
  'UTC',
] as const

export const DEFAULT_TIMEZONE_TO_ADD = 'America/New_York'

/** `America/New_York` -> `America/New York`, for display. */
export const prettyTimezone = (zone: string) => zone.replaceAll('_', ' ')

export const formatClock = (now: Date | null | undefined, timeZone: string) =>
  now
    ? now.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '--:--'
