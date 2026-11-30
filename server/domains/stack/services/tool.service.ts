import { asc, count, eq, max } from 'drizzle-orm'
import { db } from '@nuxthub/db'
import { projectStack, stack, stackToolCategory } from '~~/server/db/schema'
import { ConflictException, NotFoundException } from '~~/server/utils/exceptions'
import { generateSlug } from '~~/server/utils/slug.util'
import { resolveSlug } from '~~/server/utils/unique-slug.util'
import { nullIfEmpty } from '~~/server/utils/console.util'
import { runBatch } from '~~/server/utils/db.util'
import { recordActivity } from '~~/server/utils/activity.util'
import { TECH_CATEGORIES } from '~~/shared/constants/console'
import type { TechnologyCreateInput, TechnologyUpdateInput } from '~~/shared/schemas'
import type { Technology, ToolkitGroup, TechCategory } from '~~/shared/types/console'
import { toTechnologyDto } from '../tool.mapper'

class StackToolService {
  /** All technologies (including hidden), toolkit order. */
  async list(): Promise<Technology[]> {
    const rows = await db
      .select({ tool: stack, category: stackToolCategory.name })
      .from(stack)
      .leftJoin(stackToolCategory, eq(stack.typeId, stackToolCategory.id))
      .orderBy(asc(stack.sortOrder), asc(stack.name))

    return rows.map((row) => toTechnologyDto(row.tool, row.category))
  }

  async get(id: string): Promise<Technology> {
    const [row] = await db
      .select({ tool: stack, category: stackToolCategory.name })
      .from(stack)
      .leftJoin(stackToolCategory, eq(stack.typeId, stackToolCategory.id))
      .where(eq(stack.id, id))
      .limit(1)

    if (!row) throw new NotFoundException('Technology not found')

    return toTechnologyDto(row.tool, row.category)
  }

  async create(input: TechnologyCreateInput): Promise<Technology> {
    const name = input.name.trim()
    const slug = await resolveSlug({
      table: stack, idColumn: stack.id, slugColumn: stack.slug, desired: name
    })

    const typeId = input.category ? await this.categoryId(input.category) : null
    const [last] = await db.select({ value: max(stack.sortOrder) }).from(stack)

    const [created] = await db.insert(stack).values({
      name,
      slug,
      description: input.description ?? '',
      icon: nullIfEmpty(input.icon) ?? null,
      websiteUrl: nullIfEmpty(input.websiteUrl) ?? null,
      typeId,
      visible: input.visible ?? true,
      featured: input.featured ?? false,
      sortOrder: input.order ?? (last?.value ?? -1) + 1
    }).returning({ id: stack.id })

    const dto = await this.get(created!.id)

    await recordActivity({
      type: 'technology.added',
      entityType: 'technology',
      entityId: dto.id,
      description: `Added technology "${dto.name}"`,
      link: '/console/technologies'
    })

    return dto
  }

  async update(id: string, input: TechnologyUpdateInput): Promise<Technology> {
    const existing = await this.get(id)
    const values: Partial<typeof stack.$inferInsert> = {}

    if (input.name !== undefined) {
      values.name = input.name.trim()
      if (generateSlug(values.name) !== generateSlug(existing.name)) {
        values.slug = await resolveSlug({
          table: stack, idColumn: stack.id, slugColumn: stack.slug, desired: values.name, excludeId: id
        })
      }
    }
    if (input.category !== undefined) values.typeId = await this.categoryId(input.category)
    if (input.description !== undefined) values.description = input.description
    if (input.icon !== undefined) values.icon = nullIfEmpty(input.icon) ?? null
    if (input.websiteUrl !== undefined) values.websiteUrl = nullIfEmpty(input.websiteUrl) ?? null
    if (input.visible !== undefined) values.visible = input.visible
    if (input.featured !== undefined) values.featured = input.featured
    if (input.order !== undefined) values.sortOrder = input.order

    await db.update(stack).set({ ...values, updatedAt: new Date() }).where(eq(stack.id, id))

    const dto = await this.get(id)

    await recordActivity({
      type: 'technology.updated',
      entityType: 'technology',
      entityId: id,
      description: `Updated technology "${dto.name}"`,
      link: '/console/technologies'
    })

    return dto
  }

  /** Fails with 409 while projects still use the technology, unless detach is true. */
  async remove(id: string, options: { detach?: boolean } = {}) {
    const existing = await this.get(id)

    const [usage] = await db
      .select({ value: count() })
      .from(projectStack)
      .where(eq(projectStack.stackId, id))

    const used = usage?.value ?? 0

    if (used > 0 && !options.detach) {
      throw new ConflictException(
        `"${existing.name}" is used by ${used} project${used === 1 ? '' : 's'}. Detach it from those projects first.`
      )
    }

    await runBatch([
      db.delete(projectStack).where(eq(projectStack.stackId, id)),
      db.delete(stack).where(eq(stack.id, id))
    ])

    await recordActivity({
      type: 'technology.deleted',
      entityType: 'technology',
      entityId: null,
      description: `Removed technology "${existing.name}"`,
      link: '/console/technologies'
    })
  }

  async reorder(orderedIds: string[]) {
    await runBatch(
      orderedIds.map((id, index) =>
        db.update(stack).set({ sortOrder: index, updatedAt: new Date() }).where(eq(stack.id, id))
      )
    )
  }

  /** Visible technologies grouped by category, for the public toolkit section. */
  async listPublicToolkit(): Promise<ToolkitGroup[]> {
    const all = await this.list()

    return (TECH_CATEGORIES as readonly TechCategory[])
      .map((category) => ({
        category,
        items: all.filter((tool) => tool.visible && tool.category === category)
      }))
      .filter((group) => group.items.length > 0)
  }

  private async categoryId(name: TechCategory): Promise<string> {
    const slug = generateSlug(name)

    const [existing] = await db
      .select({ id: stackToolCategory.id })
      .from(stackToolCategory)
      .where(eq(stackToolCategory.slug, slug))
      .limit(1)

    if (existing) return existing.id

    const [created] = await db.insert(stackToolCategory).values({
      name,
      slug,
      sortOrder: TECH_CATEGORIES.indexOf(name)
    }).returning({ id: stackToolCategory.id })

    return created!.id
  }
}

export const stackToolService = new StackToolService()
