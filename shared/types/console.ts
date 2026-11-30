import type {
  ACTIVITY_ENTITIES, ACTIVITY_TYPES, AVAILABILITY_STATUSES, HOMEPAGE_SECTION_IDS,
  IDEA_CATEGORIES, IDEA_PRIORITIES, IDEA_STATUSES, NOTIFICATION_TYPES, POST_STATUSES,
  PROJECT_STATUSES, SETTINGS_SECTIONS, TECH_CATEGORIES, VERSION_ENTITIES, WIDGET_KINDS, WIDGET_SIZES,
} from '../constants/console'

export type ID = string
export type ISODate = string

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]
export type PostStatus = (typeof POST_STATUSES)[number]
export type TechCategory = (typeof TECH_CATEGORIES)[number]
export type IdeaCategory = (typeof IDEA_CATEGORIES)[number]
export type IdeaStatus = (typeof IDEA_STATUSES)[number]
export type IdeaPriority = (typeof IDEA_PRIORITIES)[number]
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]
export type VersionEntity = (typeof VERSION_ENTITIES)[number]
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number]
export type WidgetKind = (typeof WIDGET_KINDS)[number]
export type WidgetSize = (typeof WIDGET_SIZES)[number]
export type ActivityType = (typeof ACTIVITY_TYPES)[number]
export type ActivityEntity = (typeof ACTIVITY_ENTITIES)[number]

export interface ProjectType { id: ID; name: string; slug: string }

export interface Technology {
  id: ID
  name: string
  slug: string
  /** Iconify id (e.g. "logos:vue") or image URL. */
  icon: string | null
  /** null = not assigned to a toolkit category (e.g. tags created from imported projects). */
  category: TechCategory | null
  description: string
  websiteUrl: string | null
  order: number
  visible: boolean
  featured: boolean
  createdAt: ISODate
  updatedAt: ISODate
}

export interface Project {
  id: ID
  title: string
  slug: string
  description: string
  /** Markdown case study. */
  content: string
  typeId: ID | null
  coverUrl: string | null
  gallery: string[]
  technologyIds: ID[]
  githubUrl: string | null
  liveUrl: string | null
  featured: boolean
  rating: number
  order: number
  seoTitle: string
  seoDescription: string
  status: ProjectStatus
  publishedAt: ISODate | null
  createdAt: ISODate
  updatedAt: ISODate
}

/** Project as returned by the public API. */
export interface PublicProject extends Project {
  type: ProjectType | null
  technologies: Technology[]
}

export interface BlogPost {
  id: ID
  title: string
  slug: string
  excerpt: string
  /** Markdown body. */
  content: string
  coverUrl: string | null
  tags: string[]
  seoTitle: string
  seoDescription: string
  status: PostStatus
  publishedAt: ISODate | null
  scheduledAt: ISODate | null
  /** Minutes. */
  readingTime: number
  createdAt: ISODate
  updatedAt: ISODate
}

export interface SocialLink { id: ID; label: string; url: string; value: string; description: string; icon: string }
export interface HomepageSection { id: (typeof HOMEPAGE_SECTION_IDS)[number]; label: string; visible: boolean }

export interface SiteSettings {
  profile: {
    fullName: string; title: string; intro: string; bio: string; summary: string
    photoUrl: string | null; resumeUrl: string | null
  }
  homepage: {
    heroHeading: string; heroDescription: string; featuredProjectIds: ID[]
    sections: HomepageSection[]
    primaryCta: { label: string; href: string }
    secondaryCta: { label: string; href: string }
  }
  contact: { email: string; heading: string; description: string; links: SocialLink[] }
  availability: {
    status: (typeof AVAILABILITY_STATUSES)[number]
    headline: string; message: string; workTypes: string[]; ctaLabel: string; ctaHref: string
  }
  seo: {
    defaultTitle: string; titleTemplate: string; metaDescription: string
    ogImageUrl: string | null; twitterHandle: string; canonicalUrl: string; allowIndexing: boolean
  }
  footer: {
    description: string; copyright: string
    navigation: { label: string; href: string }[]; showSocialLinks: boolean
  }
}

export interface MediaAsset {
  id: ID; filename: string; url: string; mimeType: string; size: number
  width: number | null; height: number | null; alt: string; createdAt: ISODate
}

export interface ActivityEvent {
  id: ID; type: ActivityType; entityType: ActivityEntity; entityId: ID | null
  description: string; link: string | null; createdAt: ISODate
}

export interface ContentVersion {
  id: ID; entityType: VersionEntity
  /** For settings this is the section key. */
  entityId: ID
  version: number; snapshot: unknown; changeDescription: string; author: string; createdAt: ISODate
}

export interface Idea {
  id: ID; title: string
  /** Markdown. */
  description: string
  category: IdeaCategory; tags: string[]; priority: IdeaPriority; status: IdeaStatus; pinned: boolean
  createdAt: ISODate; updatedAt: ISODate
}

export interface AppNotification {
  id: ID; type: NotificationType; title: string; body: string; link: string | null; read: boolean; createdAt: ISODate
}

export interface WidgetConfig { id: WidgetKind; visible: boolean; size: WidgetSize }
export interface DashboardPrefs {
  widgets: WidgetConfig[]
  timezones: string[]
  timer: { focus: number; shortBreak: number; longBreak: number }
  notes: string
  sidebarCollapsed: boolean
}

export interface ContentStats {
  projects: { total: number; published: number; draft: number; archived: number; featured: number }
  posts: { total: number; published: number; draft: number; scheduled: number }
  technologies: { total: number; visible: number }
  projectsByType: { name: string; count: number }[]
  technologiesByCategory: { name: string; count: number }[]
  topTechnologies: { id: ID; name: string; count: number }[]
  recentlyUpdated: { id: ID; kind: 'project' | 'post'; title: string; updatedAt: ISODate }[]
}

export interface Paginated<T> { items: T[]; total: number; page: number; pageSize: number }

/** Public toolkit, grouped by category. */
export interface ToolkitGroup { category: TechCategory; items: Technology[] }
