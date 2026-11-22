
import {
  eq,
  inArray,
  type SQL
} from 'drizzle-orm'

import type {
  SQLiteTable,
  SQLiteColumn,
  SQLiteInsertValue
} from 'drizzle-orm/sqlite-core'

import { db } from '@nuxthub/db'

export abstract class BaseRepository<
  TTable extends SQLiteTable
> {
  protected readonly db = db

  constructor(
    protected readonly table: TTable,
    protected readonly primaryKey: SQLiteColumn
  ) {}

  async findAll() {
    return this.db.select()
      .from(this.table)
  }

  async findById(id: string) {
    const [result] = await this.db
      .select()
      .from(this.table)
      .where(eq(this.primaryKey, id))
      .limit(1)

    return result ?? null
  }

  async create(data: SQLiteInsertValue<TTable>) {
    const [result] = await this.db
      .insert(this.table)
      .values(data)
      .returning()

    return result
  }

  async update(
    id: string,
    data: Partial<SQLiteInsertValue<TTable>>
  ) {
    const [result] = await this.db
      .update(this.table)
      .set(data)
      .where(eq(this.primaryKey, id))
      .returning()

    return result ?? null
  }

  async delete(id: string) {
    const [result] = await this.db
      .delete(this.table)
      .where(eq(this.primaryKey, id))
      .returning()

    return result ?? null
  }

  async findByIds(ids: string[]) {
    if (!ids.length) return []

    return await this.db
      .select()
      .from(this.table)
      .where(inArray(this.primaryKey, ids))
  }  
}

export abstract class BaseSlugRepository<
  TTable extends SQLiteTable
> extends BaseRepository<TTable> {
  protected readonly db = db

  constructor(
    protected readonly table: TTable,
    protected readonly primaryKey: SQLiteColumn,
    protected readonly slugKey: SQLiteColumn
  ) {
    super(table, primaryKey)
  }

  async findBySlug(slug: string) {
    const [result] = await this.db
      .select()
      .from(this.table)
      .where(eq(this.slugKey, slug))
      .limit(1)

    return result ?? null
  }

}
