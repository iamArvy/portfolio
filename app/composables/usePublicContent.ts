import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import placeholder from '@/assets/images/placeholder.png'
import type { BlogPost, PublicProject, SiteSettings, ToolkitGroup } from '~~/shared/types/console'
import type { PostView, ProjectView, ToolkitView } from '~/types/public'

/*
 * Data for the public site, read from the public API (`/api/public/*`), which only returns
 * published content. Uses Nuxt's `useFetch`, so reads are SSR-rendered and cached by key.
 */

const toProjectView = (project: PublicProject): ProjectView => ({
  id: project.id,
  slug: project.slug,
  title: project.title,
  description: project.description,
  content: project.content,
  cover: project.coverUrl ?? placeholder,
  type: project.type?.name ?? '',
  stack: project.technologies.map((tech) => tech.name),
  links: { live: project.liveUrl ?? undefined, github: project.githubUrl ?? undefined },
  gallery: project.gallery,
  rating: project.rating,
  seoTitle: project.seoTitle,
  seoDescription: project.seoDescription,
})

const toPostView = (post: BlogPost): PostView => ({
  id: post.id,
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  content: post.content,
  cover: post.coverUrl ?? placeholder,
  date: formatDate(post.publishedAt ?? post.createdAt, { month: 'long', day: 'numeric', year: 'numeric' }),
  readingTime: `${post.readingTime} min read`,
  tags: post.tags,
  seoTitle: post.seoTitle,
  seoDescription: post.seoDescription,
})

export function usePublicProjects(options: { limit?: number } = {}) {
  return useFetch('/api/public/projects', {
    key: `public:projects:${options.limit ?? 'all'}`,
    query: { limit: options.limit },
    transform: (items: PublicProject[]) => items.map(toProjectView),
  })
}

export function usePublicProject(slug: MaybeRefOrGetter<string>) {
  return useFetch(() => `/api/public/projects/${toValue(slug)}`, {
    key: `public:project:${toValue(slug)}`,
    transform: toProjectView,
  })
}

export function usePublicPosts(options: { limit?: number } = {}) {
  return useFetch('/api/public/posts', {
    key: `public:posts:${options.limit ?? 'all'}`,
    query: { limit: options.limit },
    transform: (items: BlogPost[]) => items.map(toPostView),
  })
}

export function usePublicPost(slug: MaybeRefOrGetter<string>) {
  return useFetch(() => `/api/public/posts/${toValue(slug)}`, {
    key: `public:post:${toValue(slug)}`,
    transform: toPostView,
  })
}

/** Toolkit grouped by category, in the shape the "tech stack" section renders. */
export function usePublicToolkit() {
  return useFetch('/api/public/technologies', {
    key: 'public:toolkit',
    transform: (groups: ToolkitGroup[]): ToolkitView[] =>
      groups.map((group) => ({
        category: group.category,
        items: group.items.map((tool) => ({ name: tool.name, tagline: tool.description })),
      })),
  })
}

/** Site settings: profile, homepage, contact, availability, SEO and footer (edited in /console/website). */
export function usePublicSettings() {
  return useFetch<SiteSettings>('/api/public/settings', { key: 'public:settings' })
}

/**
 * Featured projects for the homepage: the ones picked in the console (Website > Homepage),
 * or the first `limit` published projects when none are picked.
 */
export async function usePublicFeaturedProjects(limit = 3) {
  const [{ data: projects }, { data: settings }] = await Promise.all([usePublicProjects(), usePublicSettings()])

  return computed(() => {
    const list = projects.value ?? []
    const picked = (settings.value?.homepage.featuredProjectIds ?? [])
      .map((id) => list.find((project) => project.id === id))
      .filter((project): project is ProjectView => !!project)

    return (picked.length ? picked : list).slice(0, limit)
  })
}
