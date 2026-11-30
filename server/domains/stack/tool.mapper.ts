import type { stack } from '~~/server/db/schema'
import { TECH_CATEGORIES } from '~~/shared/constants/console'
import type { TechCategory, Technology } from '~~/shared/types/console'

type ToolRow = typeof stack.$inferSelect

export function toTechnologyDto(row: ToolRow, categoryName: string | null): Technology {
  const category = (TECH_CATEGORIES as readonly string[]).includes(categoryName ?? '')
    ? (categoryName as TechCategory)
    : null

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    icon: row.icon ?? null,
    category,
    description: row.description ?? '',
    websiteUrl: row.websiteUrl ?? null,
    order: row.sortOrder,
    visible: row.visible,
    featured: row.featured,
    createdAt: row.createdAt.toISOString(),
    updatedAt: (row.updatedAt ?? row.createdAt).toISOString()
  }
}
