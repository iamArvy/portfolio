import {
  text,
  integer,
  sqliteTable,
  primaryKey,
} from 'drizzle-orm/sqlite-core'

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

export const stack = sqliteTable('stack', {
  ...baseContentTable(),
  icon: text('icon'),
  typeId: text('type_id')
    .references(() => stackToolCategory.id),
})

export const stackToolCategory = sqliteTable('stack_tool_categories', {
  ...baseContentTable(),
})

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

  published: integer('published', {
    mode: 'boolean'
  }).default(false).notNull()
})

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
  })
])

export const blog = sqliteTable('blog', {
  ...baseContentTable(),

  content: text('content'),
  image: text('image'),

 tags: text('tags', {
    mode: 'json'
  }).$type<string[]>(), 

  readingTime: text('reading_time')
})
