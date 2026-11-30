import {
  text,
  integer,
  sqliteTable,
  primaryKey,
  index,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'
import { relations } from 'drizzle-orm'

/*
 * Enumerations are declared locally (no Nuxt aliases) so drizzle-kit can load
 * this file on its own. The same values are mirrored in shared/ in Phase 4.
 */
export const PROJECT_STATUSES = ['draft', 'published', 'archived'] as const
export const POST_STATUSES = ['draft', 'scheduled', 'published'] as const
export const IDEA_CATEGORIES = ['Project', 'Blog', 'Technical', 'Research', 'Product', 'Note'] as const
export const IDEA_STATUSES = ['inbox', 'exploring', 'planned', 'in_progress', 'completed', 'archived'] as const
export const IDEA_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const
export const NOTIFICATION_TYPES = ['success', 'warning', 'error', 'info'] as const
export const VERSION_ENTITIES = ['project', 'post', 'settings'] as const
export const ACTIVITY_ENTITIES = ['project', 'post', 'technology', 'settings', 'media', 'idea', 'deployment'] as const
export const SETTINGS_SECTIONS = ['profile', 'homepage', 'contact', 'availability', 'seo', 'footer'] as const

export const baseTable = () => ({
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  createdAt: integer('created_at', {
    mode: 'timestamp'
  }).notNull().$defaultFn(() => new Date())
})

export const baseContentTable = () => ({
  ...baseTable(),

  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
})

/*
 * Nullable on purpose: SQLite cannot add a NOT NULL column with a
 * non-constant default to a table that already has rows. Readers should use
 * `updatedAt ?? createdAt`.
 */
export const updatedAtColumn = () => ({
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
})

/* ------------------------------------------------------------------ */
/* Stack / technologies                                                */
/* ------------------------------------------------------------------ */

export const stack = sqliteTable('stack', {
  ...baseContentTable(),
  icon: text('icon'),
  typeId: text('type_id')
    .references(() => stackToolCategory.id),

  // Console additions
  websiteUrl: text('website_url'),
  visible: integer('visible', { mode: 'boolean' }).default(true).notNull(),
  featured: integer('featured', { mode: 'boolean' }).default(false).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  ...updatedAtColumn(),
}, (table) => [
  index('stack_type_idx').on(table.typeId),
  index('stack_sort_idx').on(table.sortOrder),
])

export const stackToolCategory = sqliteTable('stack_tool_categories', {
  ...baseContentTable(),
  sortOrder: integer('sort_order').default(0).notNull(),
})

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export const projectTypes = sqliteTable('project_types', {
  ...baseContentTable(),
})

export const projects = sqliteTable('projects', {
  ...baseContentTable(),
  content: text('content'),
  image: text('image'),

  liveUrl: text('live_url'),
  repositoryUrl: text('repository_url'),

  gallery: text('gallery', {
    mode: 'json'
  }).$type<string[]>(),

  typeId: text('type_id')
    .references(() => projectTypes.id),

  rating: integer('rating'),

  featured: integer('featured', {
    mode: 'boolean'
  }).default(false).notNull(),

  // Legacy flag, kept in sync with `status === 'published'` by the services.
  published: integer('published', {
    mode: 'boolean'
  }).default(false).notNull(),

  // Console additions
  status: text('status', { enum: PROJECT_STATUSES }).default('draft').notNull(),
  publishedAt: integer('published_at', { mode: 'timestamp' }),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  sortOrder: integer('sort_order').default(0).notNull(),
  ...updatedAtColumn(),
}, (table) => [
  index('projects_status_idx').on(table.status),
  index('projects_featured_idx').on(table.featured),
  index('projects_type_idx').on(table.typeId),
  index('projects_sort_idx').on(table.sortOrder),
])

export const projectStack = sqliteTable('project_stack', {
  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),

  stackId: text('stack_id')
    .notNull()
    .references(() => stack.id, { onDelete: 'cascade' })
}, (table) => [
  primaryKey({
    columns: [table.projectId, table.stackId]
  }),
  index('project_stack_stack_idx').on(table.stackId),
])

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export const blog = sqliteTable('blog', {
  ...baseContentTable(),

  content: text('content'),
  image: text('image'),

  tags: text('tags', {
    mode: 'json'
  }).$type<string[]>(),

  // Legacy free-text value (e.g. "2 mins"). The console uses readingMinutes.
  readingTime: text('reading_time'),

  // Console additions
  readingMinutes: integer('reading_minutes').default(1).notNull(),
  status: text('status', { enum: POST_STATUSES }).default('draft').notNull(),
  publishedAt: integer('published_at', { mode: 'timestamp' }),
  scheduledAt: integer('scheduled_at', { mode: 'timestamp' }),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ...updatedAtColumn(),
}, (table) => [
  index('blog_status_idx').on(table.status),
  index('blog_published_idx').on(table.publishedAt),
  index('blog_scheduled_idx').on(table.scheduledAt),
])

/* ------------------------------------------------------------------ */
/* Console: ideas, notifications, activity, versions                   */
/* ------------------------------------------------------------------ */

export const ideas = sqliteTable('ideas', {
  ...baseTable(),
  title: text('title').notNull(),
  description: text('description').default('').notNull(),
  category: text('category', { enum: IDEA_CATEGORIES }).default('Project').notNull(),
  tags: text('tags', { mode: 'json' }).$type<string[]>().notNull().$defaultFn(() => []),
  priority: text('priority', { enum: IDEA_PRIORITIES }).default('medium').notNull(),
  status: text('status', { enum: IDEA_STATUSES }).default('inbox').notNull(),
  pinned: integer('pinned', { mode: 'boolean' }).default(false).notNull(),
  ...updatedAtColumn(),
}, (table) => [
  index('ideas_status_idx').on(table.status),
  index('ideas_pinned_idx').on(table.pinned),
])

export const notifications = sqliteTable('notifications', {
  ...baseTable(),
  type: text('type', { enum: NOTIFICATION_TYPES }).default('info').notNull(),
  title: text('title').notNull(),
  body: text('body').default('').notNull(),
  link: text('link'),
  read: integer('read', { mode: 'boolean' }).default(false).notNull(),
}, (table) => [
  index('notifications_read_idx').on(table.read),
  index('notifications_created_idx').on(table.createdAt),
])

export const activityEvents = sqliteTable('activity_events', {
  ...baseTable(),
  // ActivityType from the console contract, e.g. "post.published"
  type: text('type').notNull(),
  entityType: text('entity_type', { enum: ACTIVITY_ENTITIES }).notNull(),
  entityId: text('entity_id'),
  description: text('description').notNull(),
  link: text('link'),
}, (table) => [
  index('activity_created_idx').on(table.createdAt),
  index('activity_entity_idx').on(table.entityType, table.entityId),
])

/*
 * Polymorphic by design (no foreign key): for entityType "settings" the
 * entityId is the settings section key. Services delete versions when the
 * owning project/post is deleted.
 */
export const contentVersions = sqliteTable('content_versions', {
  ...baseTable(),
  entityType: text('entity_type', { enum: VERSION_ENTITIES }).notNull(),
  entityId: text('entity_id').notNull(),
  version: integer('version').notNull(),
  snapshot: text('snapshot', { mode: 'json' }).$type<unknown>().notNull(),
  changeDescription: text('change_description').default('').notNull(),
  author: text('author').default('admin').notNull(),
}, (table) => [
  uniqueIndex('content_versions_entity_version_uq').on(table.entityType, table.entityId, table.version),
  index('content_versions_entity_idx').on(table.entityType, table.entityId),
])

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export const mediaAssets = sqliteTable('media_assets', {
  ...baseTable(),
  // Pathname inside the NuxtHub blob store (R2 in production)
  pathname: text('pathname').notNull().unique(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  size: integer('size').notNull(),
  width: integer('width'),
  height: integer('height'),
  alt: text('alt').default('').notNull(),
  ...updatedAtColumn(),
}, (table) => [
  index('media_created_idx').on(table.createdAt),
  index('media_mime_idx').on(table.mimeType),
])

/* ------------------------------------------------------------------ */
/* Site settings & dashboard preferences (single-owner app)            */
/* ------------------------------------------------------------------ */

// One row per section: profile | homepage | contact | availability | seo | footer
export const siteSettings = sqliteTable('site_settings', {
  section: text('section', { enum: SETTINGS_SECTIONS }).primaryKey(),
  value: text('value', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
  ...updatedAtColumn(),
})

// Single row, id = 'default'
export const dashboardPrefs = sqliteTable('dashboard_prefs', {
  id: text('id').primaryKey().$defaultFn(() => 'default'),
  value: text('value', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
  ...updatedAtColumn(),
})

/* ------------------------------------------------------------------ */
/* Relations                                                           */
/* ------------------------------------------------------------------ */

export const projectTypesRelations = relations(projectTypes, ({ many }) => ({
  projects: many(projects),
}))

export const projectsRelations = relations(projects, ({ one, many }) => ({
  type: one(projectTypes, {
    fields: [projects.typeId],
    references: [projectTypes.id],
  }),
  stack: many(projectStack),
}))

export const stackToolCategoryRelations = relations(stackToolCategory, ({ many }) => ({
  tools: many(stack),
}))

export const stackRelations = relations(stack, ({ one, many }) => ({
  category: one(stackToolCategory, {
    fields: [stack.typeId],
    references: [stackToolCategory.id],
  }),
  projects: many(projectStack),
}))

export const projectStackRelations = relations(projectStack, ({ one }) => ({
  project: one(projects, {
    fields: [projectStack.projectId],
    references: [projects.id],
  }),
  tool: one(stack, {
    fields: [projectStack.stackId],
    references: [stack.id],
  }),
}))
