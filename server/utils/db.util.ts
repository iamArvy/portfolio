import { db } from '@nuxthub/db'

/**
 * D1 allows at most 100 bound parameters per statement, so any `IN (...)`
 * list or multi-row insert must stay below that.
 */
export const MAX_IN = 90

export function chunk<T>(items: T[], size = MAX_IN): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Statement = any

/**
 * D1 has no interactive transactions (`db.transaction` fails), so multi-statement
 * writes use `db.batch`, which D1 runs atomically. Local SQLite has no batch API,
 * so statements run one by one there (not atomic).
 */
export async function runBatch(statements: Statement[], size = 50) {
  for (let i = 0; i < statements.length; i += size) {
    const part = statements.slice(i, i + size)
    if (!part.length) continue

    if (typeof (db as Statement).batch === 'function') {
      await (db as Statement).batch(part)
    } else {
      for (const statement of part) await statement
    }
  }
}
