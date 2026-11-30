import { sql, or, type SQL } from 'drizzle-orm'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'

export const toIso = (date: Date | null | undefined) => (date ? date.toISOString() : null)

/** '' and whitespace-only strings become null; undefined stays undefined (field not provided). */
export function nullIfEmpty(value: string | null | undefined) {
  if (value === undefined) return undefined
  if (value === null) return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, '\\$&')
}

/** Case-insensitive "contains" across several columns. */
export function likeAny(columns: SQLiteColumn[], term: string): SQL | undefined {
  const pattern = `%${escapeLike(term)}%`
  return or(...columns.map((column) => sql`${column} LIKE ${pattern} ESCAPE '\\'`))
}

export function offsetOf(page: number, pageSize: number) {
  return (page - 1) * pageSize
}

export function wordCount(markdown: string) {
  return markdown.trim() ? markdown.trim().split(/\s+/).length : 0
}

export function readingMinutes(markdown: string) {
  return Math.max(1, Math.ceil(wordCount(markdown) / 200))
}
