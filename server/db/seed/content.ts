import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/server'
import { db } from '@nuxthub/db'
import {
  blog,
  dashboardPrefs,
  projectStack,
  projectTypes,
  projects,
  siteSettings,
  stack,
  stackToolCategory,
} from '~~/server/db/schema'
import { generateSlug } from '~~/server/utils/slug.util'
import {
  DEFAULT_DASHBOARD,
  SEED_CATEGORIES,
  SEED_TOOLS,
  buildDefaultSettings,
} from './baseline'

interface ContentProject {
  title: string
  description?: string
  slug?: string
  stem?: string
  type?: string
  cover?: string
  stack?: string[]
  gallery?: string[]
  rating?: number
  links?: { live?: string; github?: string }
  rawbody?: string
}

interface ContentPost {
  title: string
  slug?: string
  stem?: string
  date?: string
  tags?: string[]
  cover?: string
  excerpt?: string
  description?: string
  readingTime?: string
  rawbody?: string
}

export interface SeedReport {
  categories: number
  tools: number
  projectTypes: number
  projects: { inserted: number; skipped: string[] }
  posts: { inserted: number; skipped: string[] }
  settings: number
  warnings: string[]
}

const BATCH_SIZE = 25 // D1 allows 100 bound params per statement; keep batches small

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Stmt = any

/** Runs statements in atomic batches (D1); falls back to sequential execution (local SQLite). */
async function run(stmts: Stmt[]) {
  for (let i = 0; i < stmts.length; i += BATCH_SIZE) {
    const chunk = stmts.slice(i, i + BATCH_SIZE)
    try {
      if (typeof (db as Stmt).batch === 'function') {
        await (db as Stmt).batch(chunk)
        continue
      }
    } catch (error) {
      console.warn('[seed] batch failed, retrying sequentially', error)
    }
    for (const stmt of chunk) await stmt
  }
}

const key = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')
const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

function stripFrontmatter(raw: string) {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim()
}

function firstParagraph(markdown: string) {
  const line = markdown
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('#') && !l.startsWith('---') && !l.startsWith('```'))
  return (line ?? '').replace(/[*_`>[\]]/g, '').slice(0, 200)
}

function parseMinutes(value?: string) {
  const match = value?.match(/\d+/)
  return match ? Math.max(1, Number(match[0])) : 1
}

export async function seedFromContent(event: H3Event): Promise<SeedReport> {
  const report: SeedReport = {
    categories: 0,
    tools: 0,
    projectTypes: 0,
    projects: { inserted: 0, skipped: [] },
    posts: { inserted: 0, skipped: [] },
    settings: 0,
    warnings: [],
  }

  const contentProjects = (await queryCollection(event, 'projects').order('rating', 'DESC').all()) as unknown as ContentProject[]
  const contentPosts = (await queryCollection(event, 'blogs').all()) as unknown as ContentPost[]

  // ---- existing rows ------------------------------------------------
  const [cats, types, tools, existingProjects, existingPosts] = await Promise.all([
    db.select({ id: stackToolCategory.id, slug: stackToolCategory.slug }).from(stackToolCategory),
    db.select({ id: projectTypes.id, slug: projectTypes.slug }).from(projectTypes),
    db.select({ id: stack.id, name: stack.name, slug: stack.slug }).from(stack),
    db.select({ slug: projects.slug }).from(projects),
    db.select({ slug: blog.slug }).from(blog),
  ])

  const categoryIds = new Map(cats.map((c) => [c.slug, c.id]))
  const typeIds = new Map(types.map((t) => [t.slug, t.id]))
  const toolIds = new Map<string, string>() // normalised name or slug -> id
  const toolSlugs = new Map<string, string>() // slug -> id
  for (const t of tools) {
    toolIds.set(key(t.name), t.id)
    toolIds.set(key(t.slug), t.id)
    toolSlugs.set(t.slug, t.id)
  }

  const stmts: Stmt[] = []

  // ---- categories -----------------------------------------------------
  SEED_CATEGORIES.forEach((name, index) => {
    const slug = generateSlug(name)
    if (categoryIds.has(slug)) return
    const id = crypto.randomUUID()
    categoryIds.set(slug, id)
    stmts.push(db.insert(stackToolCategory).values({ id, name, slug, sortOrder: index }).onConflictDoNothing())
    report.categories++
  })

  // ---- toolkit (visible) ------------------------------------------------
  SEED_TOOLS.forEach((tool, index) => {
    if (toolIds.has(key(tool.name))) return
    const slug = generateSlug(tool.name)
    if (toolSlugs.has(slug)) return
    const id = crypto.randomUUID()
    toolIds.set(key(tool.name), id)
    toolSlugs.set(slug, id)
    stmts.push(
      db.insert(stack).values({
        id,
        name: tool.name,
        slug,
        description: tool.tagline,
        typeId: categoryIds.get(generateSlug(tool.category)) ?? null,
        visible: true,
        sortOrder: index,
      }).onConflictDoNothing(),
    )
    report.tools++
  })

  // ---- project types and project-only tools ------------------------------
  let extraToolOrder = SEED_TOOLS.length
  for (const item of contentProjects) {
    const typeName = item.type?.trim()
    if (typeName) {
      const slug = generateSlug(typeName)
      if (!typeIds.has(slug)) {
        const id = crypto.randomUUID()
        typeIds.set(slug, id)
        stmts.push(db.insert(projectTypes).values({ id, name: capitalise(typeName), slug }).onConflictDoNothing())
        report.projectTypes++
      }
    }

    for (const name of item.stack ?? []) {
      if (toolIds.has(key(name))) continue
      const slug = generateSlug(name)
      const existing = toolSlugs.get(slug)
      if (existing) {
        toolIds.set(key(name), existing)
        continue
      }
      const id = crypto.randomUUID()
      toolIds.set(key(name), id)
      toolSlugs.set(slug, id)
      // Used only as a project tag, so hidden from the public toolkit.
      stmts.push(
        db.insert(stack).values({ id, name, slug, visible: false, sortOrder: extraToolOrder++ }).onConflictDoNothing(),
      )
      report.tools++
    }
  }

  // ---- projects --------------------------------------------------------
  const projectSlugs = new Set(existingProjects.map((p) => p.slug))
  contentProjects.forEach((item, index) => {
    const slug = item.slug ?? item.stem?.split('/').pop() ?? generateSlug(item.title)
    if (projectSlugs.has(slug)) {
      report.projects.skipped.push(slug)
      return
    }
    projectSlugs.add(slug)

    const body = item.rawbody ? stripFrontmatter(item.rawbody) : ''
    if (!body) report.warnings.push(`Project "${slug}" has no raw markdown body (content left empty).`)

    const id = crypto.randomUUID()
    const typeSlug = item.type?.trim() ? generateSlug(item.type.trim()) : null

    stmts.push(
      db.insert(projects).values({
        id,
        name: item.title,
        slug,
        description: item.description ?? null,
        content: body,
        image: item.cover ?? null,
        liveUrl: item.links?.live ?? null,
        repositoryUrl: item.links?.github ?? null,
        gallery: item.gallery ?? [],
        typeId: typeSlug ? (typeIds.get(typeSlug) ?? null) : null,
        rating: typeof item.rating === 'number' ? item.rating : null,
        featured: false,
        published: true,
        status: 'published',
        publishedAt: new Date(),
        sortOrder: index,
      }).onConflictDoNothing(),
    )

    const linked = new Set<string>()
    for (const name of item.stack ?? []) {
      const stackId = toolIds.get(key(name))
      if (!stackId || linked.has(stackId)) continue
      linked.add(stackId)
      stmts.push(db.insert(projectStack).values({ projectId: id, stackId }).onConflictDoNothing())
    }
    report.projects.inserted++
  })

  // ---- blog posts -------------------------------------------------------
  const postSlugs = new Set(existingPosts.map((p) => p.slug))
  for (const item of contentPosts) {
    const slug = item.slug ?? item.stem?.split('/').pop() ?? generateSlug(item.title)
    if (postSlugs.has(slug)) {
      report.posts.skipped.push(slug)
      continue
    }
    postSlugs.add(slug)

    const body = item.rawbody ? stripFrontmatter(item.rawbody) : ''
    if (!body) report.warnings.push(`Post "${slug}" has no raw markdown body (content left empty).`)

    const parsed = item.date ? new Date(item.date) : null
    const publishedAt = parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date()

    stmts.push(
      db.insert(blog).values({
        name: item.title,
        slug,
        description: item.excerpt ?? item.description ?? firstParagraph(body),
        content: body,
        image: item.cover ?? null,
        tags: item.tags ?? [],
        readingTime: item.readingTime ?? null,
        readingMinutes: parseMinutes(item.readingTime),
        status: 'published',
        publishedAt,
      }).onConflictDoNothing(),
    )
    report.posts.inserted++
  }

  // ---- site settings + dashboard prefs ------------------------------------
  for (const [section, value] of Object.entries(buildDefaultSettings())) {
    stmts.push(
      db.insert(siteSettings).values({ section: section as 'profile', value }).onConflictDoNothing(),
    )
    report.settings++
  }
  stmts.push(db.insert(dashboardPrefs).values({ id: 'default', value: DEFAULT_DASHBOARD }).onConflictDoNothing())

  await run(stmts)
  return report
}
