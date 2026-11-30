// Plain `Intl` (built into the platform): no date library needed.

const DATE: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
const TIME: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false }

export const formatDate = (iso: string | Date | null | undefined, options: Intl.DateTimeFormatOptions = DATE) =>
  iso ? new Intl.DateTimeFormat('en-US', options).format(new Date(iso)) : '—'

export const formatDateTime = (iso: string | Date | null | undefined) =>
  iso ? `${formatDate(iso)} · ${new Intl.DateTimeFormat('en-GB', TIME).format(new Date(iso))}` : '—'

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
]

/** "3 days ago", "yesterday", "in 2 hours". */
export function formatRelative(iso: string | Date | null | undefined, now = new Date()) {
  if (!iso) return '—'

  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000)
  const distance = Math.abs(seconds)

  if (distance < 45) return 'just now'

  const [unit, size] = UNITS.find(([, unitSize]) => distance >= unitSize) ?? ['minute', 60]
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(seconds / size), unit)
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`

const pad = (value: number) => String(value).padStart(2, '0')

/** ISO string -> value for <input type="datetime-local"> (local time, no seconds). */
export function toDateTimeLocal(iso: string | null | undefined) {
  if (!iso) return ''
  const date = new Date(iso)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** <input type="datetime-local"> value -> ISO string (what the API expects), or null when empty. */
export function fromDateTimeLocal(value: string | null | undefined) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** Client-side slug preview; the server's slug is authoritative. */
export function slugifyClient(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
