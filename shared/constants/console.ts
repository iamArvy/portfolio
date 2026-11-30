/**
 * Console constants shared by the app and the server.
 * Import explicitly: `~~/shared/constants/console` (or `#shared/constants/console`).
 */
export const PROJECT_STATUSES = ['draft', 'published', 'archived'] as const
export const POST_STATUSES = ['draft', 'scheduled', 'published'] as const
export const TECH_CATEGORIES = ['Frontend', 'Backend', 'DevOps & Cloud'] as const
export const IDEA_CATEGORIES = ['Project', 'Blog', 'Technical', 'Research', 'Product', 'Note'] as const
export const IDEA_STATUSES = ['inbox', 'exploring', 'planned', 'in_progress', 'completed', 'archived'] as const
export const IDEA_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const
export const NOTIFICATION_TYPES = ['success', 'warning', 'error', 'info'] as const
export const VERSION_ENTITIES = ['project', 'post', 'settings'] as const
export const SETTINGS_SECTIONS = ['profile', 'homepage', 'contact', 'availability', 'seo', 'footer'] as const
export const HOMEPAGE_SECTION_IDS = ['hero', 'stack', 'projects', 'blog', 'contact'] as const
export const AVAILABILITY_STATUSES = ['available', 'limited', 'unavailable'] as const
export const WIDGET_KINDS = [
  'welcome', 'stats', 'health', 'quick-actions', 'activity', 'deployment', 'dev-stats',
  'heatmap', 'github', 'world-clock', 'focus-timer', 'terminal', 'notes', 'upcoming',
] as const
export const WIDGET_SIZES = ['sm', 'md', 'lg', 'xl'] as const
export const ACTIVITY_ENTITIES = ['project', 'post', 'technology', 'settings', 'media', 'idea', 'deployment'] as const
export const ACTIVITY_TYPES = [
  'project.created', 'project.updated', 'project.published', 'project.unpublished', 'project.archived', 'project.deleted',
  'post.created', 'post.updated', 'post.published', 'post.scheduled', 'post.unpublished', 'post.deleted',
  'technology.added', 'technology.updated', 'technology.deleted',
  'profile.updated', 'settings.updated', 'media.uploaded', 'media.deleted',
  'idea.created', 'version.restored', 'deployment.detected',
] as const

export const MEDIA_MAX_BYTES = 4 * 1024 * 1024 // Vercel serverless request bodies are limited to ~4.5 MB
export const MEDIA_ALLOWED_TYPES = [
  'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml', 'application/pdf',
] as const
