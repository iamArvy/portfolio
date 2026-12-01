/**
 * View models for the public site. They keep the shape the public components were written
 * against (when content came from @nuxt/content), so ProjectCard, BlogCard and the pages need
 * no changes beyond where their data comes from.
 */
export interface ProjectView {
  id: string
  slug: string
  title: string
  description: string
  /** Markdown case study. */
  content: string
  cover?: string
  type: string
  stack: string[]
  links: { live?: string; github?: string }
  gallery: string[]
  rating: number
  seoTitle: string
  seoDescription: string
}

export interface PostView {
  id: string
  slug: string
  title: string
  excerpt: string
  /** Markdown body. */
  content: string
  cover?: string
  /** e.g. "November 2, 2025" */
  date: string
  /** e.g. "2 min read" */
  readingTime: string
  tags: string[]
  seoTitle: string
  seoDescription: string
}

export interface ToolkitView {
  category: string
  items: { name: string; tagline: string }[]
}
