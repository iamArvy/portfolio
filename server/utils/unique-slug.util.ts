import { and, ne, sql } from 'drizzle-orm'
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core'
import { db } from '@nuxthub/db'
import { ConflictException } from '~~/server/utils/exceptions'
import { generateSlug } from '~~/server/utils/slug.util'
import { escapeLike } from '~~/server/utils/console.util'

interface SlugOptions {
  table: SQLiteTable
  idColumn: SQLiteColumn
  slugColumn: SQLiteColumn
  /** Title (generated mode) or the exact slug (strict mode). */
  desired: string
  excludeId?: string | null
  /** strict: the slug was typed by the user, so a clash is a 409 instead of "-2". */
  strict?: boolean
  fallback?: string
}

export async function resolveSlug(options: SlugOptions): Promise<string> {
  const base = options.strict ? options.desired : (generateSlug(options.desired) || options.fallback || 'untitled')
  const pattern = `${escapeLike(base)}%`

  const conditions = [sql`${options.slugColumn} LIKE ${pattern} ESCAPE '\\'`]
  if (options.excludeId) conditions.push(ne(options.idColumn, options.excludeId))

  const rows = await db
    .select({ slug: options.slugColumn })
    .from(options.table)
    .where(and(...conditions))

  const taken = new Set(rows.map((row) => String(row.slug)))

  if (!taken.has(base)) return base

  if (options.strict) {
    throw new ConflictException(`Slug "${base}" is already in use`)
  }

  let n = 2
  while (taken.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}
