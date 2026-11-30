/**
 * Cache keys for console data (useAsyncData keys). Invalidation is prefix based:
 * invalidating "console:posts" also refreshes "console:posts:one:<id>" and "console:posts:tags".
 */
export const CONSOLE_KEYS = {
  projects: 'console:projects',
  project: (id: string) => `console:projects:one:${id}`,
  projectTypes: 'console:project-types',
  technologies: 'console:technologies',
  posts: 'console:posts',
  post: (id: string) => `console:posts:one:${id}`,
  postTags: 'console:posts:tags',
  settings: 'console:settings',
  media: 'console:media',
  activity: 'console:activity',
  versions: 'console:versions',
  ideas: 'console:ideas',
  notifications: 'console:notifications',
  dashboard: 'console:dashboard',
  stats: 'console:stats',
  github: 'console:github',
} as const

/** Content mutations always refresh these too (dashboard stats, activity feed, history, bell). */
export const CONSOLE_SIDE_EFFECT_KEYS: string[] = [
  CONSOLE_KEYS.stats,
  CONSOLE_KEYS.activity,
  CONSOLE_KEYS.versions,
  CONSOLE_KEYS.notifications,
]
