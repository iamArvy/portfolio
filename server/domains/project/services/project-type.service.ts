import { asc } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { projectTypes } from '~~/server/db/schema'
import { resolveSlug } from '~~/server/utils/unique-slug.util'
import { generateSlug } from '~~/server/utils/slug.util'
import type { ProjectType } from '~~/shared/types/console'

const toDto = (row: typeof projectTypes.$inferSelect): ProjectType => ({
  id: row.id,
  name: row.name,
  slug: row.slug
})

class ProjectTypeService {
  async list(): Promise<ProjectType[]> {
    const rows = await db.select().from(projectTypes).orderBy(asc(projectTypes.name))
    return rows.map(toDto)
  }

  /** Idempotent: returns the existing type when one with the same slug exists. */
  async create(name: string): Promise<ProjectType> {
    const trimmed = name.trim()
    const slug = generateSlug(trimmed)

    const existing = (await db.select().from(projectTypes)).find((row) => row.slug === slug)
    if (existing) return toDto(existing)

    const uniqueSlug = await resolveSlug({
      table: projectTypes, idColumn: projectTypes.id, slugColumn: projectTypes.slug, desired: trimmed
    })

    const [created] = await db
      .insert(projectTypes)
      .values({ name: trimmed, slug: uniqueSlug })
      .returning()

    return toDto(created!)
  }
}

export const projectTypeService = new ProjectTypeService()
