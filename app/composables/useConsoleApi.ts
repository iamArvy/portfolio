import type {
  ActivityEvent, AppNotification, BlogPost, ContentStats, ContentVersion, DashboardPrefs, ID, Idea,
  MediaAsset, Paginated, PostStatus, Project, ProjectStatus, ProjectType, SettingsSection, SiteSettings,
  Technology, VersionEntity,
} from '~~/shared/types/console'
import type {
  IdeaCreateBody, IdeaUpdateBody, PostCreateBody, PostUpdateBody, ProjectCreateBody,
  ProjectUpdateBody, TechnologyCreateInput, TechnologyUpdateInput,
} from '~~/shared/schemas'
import type { ActivityParams, MediaListParams, PostListParams, ProjectListParams } from '~/types/api'

type RequestOptions = Parameters<typeof $fetch>[1]

const BASE = '/api/admin'

/**
 * Typed client for the console's admin API (the Vue counterpart of the source's `ArvyApi`).
 * Call it at the top level of `<script setup>` or another composable, then use the returned
 * object anywhere (event handlers, mutations).
 *
 * Reads use `useRequestFetch()`, so the session cookie is forwarded during SSR. A 401 on the
 * client clears the session and sends the user to /console/login?redirect=...
 */
export function useConsoleApi() {
  const fetcher = useRequestFetch()
  const route = useRoute()
  const { clear } = useUserSession()
  // Shared across every useConsoleApi() instance so parallel 401s redirect only once.
  const redirecting = useState('console:auth-redirecting', () => false)

  async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    try {
      return (await fetcher(url, options as never)) as T
    } catch (error) {
      if (
        import.meta.client &&
        isUnauthorizedError(error) &&
        !redirecting.value &&
        !route.path.startsWith('/console/login')
      ) {
        redirecting.value = true
        try {
          await clear().catch(() => undefined)
          await navigateTo({ path: '/console/login', query: { redirect: route.fullPath } })
        } finally {
          redirecting.value = false
        }
      }
      throw error
    }
  }

  const send = <T>(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, body?: unknown, query?: Record<string, unknown>) =>
    request<T>(url, { method, body: body as never, query: query as never })

  return {
    projects: {
      list: (params: ProjectListParams = {}) => request<Paginated<Project>>(`${BASE}/projects`, { query: params }),
      get: (id: ID) => request<Project>(`${BASE}/projects/${id}`),
      create: (input: ProjectCreateBody) => send<Project>('POST', `${BASE}/projects`, input),
      update: (id: ID, input: ProjectUpdateBody) => send<Project>('PATCH', `${BASE}/projects/${id}`, input),
      remove: (id: ID) => send<{ ok: true }>('DELETE', `${BASE}/projects/${id}`),
      duplicate: (id: ID) => send<Project>('POST', `${BASE}/projects/${id}/duplicate`),
      setStatus: (id: ID, status: ProjectStatus) => send<Project>('PUT', `${BASE}/projects/${id}/status`, { status }),
      reorder: (orderedIds: ID[]) => send<{ ok: true }>('PUT', `${BASE}/projects/reorder`, { orderedIds }),
    },

    projectTypes: {
      list: () => request<ProjectType[]>(`${BASE}/project-types`),
      create: (name: string) => send<ProjectType>('POST', `${BASE}/project-types`, { name }),
    },

    technologies: {
      list: () => request<Technology[]>(`${BASE}/technologies`),
      create: (input: TechnologyCreateInput) => send<Technology>('POST', `${BASE}/technologies`, input),
      update: (id: ID, input: TechnologyUpdateInput) => send<Technology>('PATCH', `${BASE}/technologies/${id}`, input),
      /** 409 while projects still use it, unless `detach` is true. */
      remove: (id: ID, options: { detach?: boolean } = {}) =>
        send<{ ok: true }>('DELETE', `${BASE}/technologies/${id}`, undefined, options.detach ? { detach: true } : undefined),
      reorder: (orderedIds: ID[]) => send<{ ok: true }>('PUT', `${BASE}/technologies/reorder`, { orderedIds }),
    },

    posts: {
      list: (params: PostListParams = {}) => request<Paginated<BlogPost>>(`${BASE}/posts`, { query: params }),
      get: (id: ID) => request<BlogPost>(`${BASE}/posts/${id}`),
      create: (input: PostCreateBody) => send<BlogPost>('POST', `${BASE}/posts`, input),
      /** `autosave: true` skips version snapshots and activity events. */
      update: (id: ID, input: PostUpdateBody, options: { autosave?: boolean; changeDescription?: string } = {}) =>
        send<BlogPost>('PATCH', `${BASE}/posts/${id}`, { ...input, ...options }),
      remove: (id: ID) => send<{ ok: true }>('DELETE', `${BASE}/posts/${id}`),
      duplicate: (id: ID) => send<BlogPost>('POST', `${BASE}/posts/${id}/duplicate`),
      setStatus: (id: ID, status: PostStatus, scheduledAt?: string | null) =>
        send<BlogPost>('PUT', `${BASE}/posts/${id}/status`, { status, scheduledAt }),
      tags: () => request<{ name: string; count: number }[]>(`${BASE}/posts/tags`),
    },

    settings: {
      get: () => request<SiteSettings>(`${BASE}/settings`),
      update: <K extends SettingsSection>(section: K, value: SiteSettings[K]) =>
        send<SiteSettings>('PUT', `${BASE}/settings/${section}`, value),
    },

    media: {
      list: (params: MediaListParams = {}) => request<Paginated<MediaAsset>>(`${BASE}/media`, { query: params }),
      /** Measures image size in the browser and uploads as multipart. Max 4 MB. */
      upload: async (file: File, alt?: string) => {
        const form = new FormData()
        form.append('file', file)
        if (alt) form.append('alt', alt)

        const size = await readImageSize(file)
        if (size) {
          form.append('width', String(size.width))
          form.append('height', String(size.height))
        }

        return send<MediaAsset>('POST', `${BASE}/media`, form)
      },
      update: (id: ID, input: { alt?: string; filename?: string }) => send<MediaAsset>('PATCH', `${BASE}/media/${id}`, input),
      usage: (id: ID) => request<{ kind: string; label: string; link: string }[]>(`${BASE}/media/${id}/usage`),
      /** 409 while the asset is referenced, unless `force` is true. */
      remove: (id: ID, options: { force?: boolean } = {}) =>
        send<{ ok: true }>('DELETE', `${BASE}/media/${id}`, undefined, options.force ? { force: true } : undefined),
    },

    activity: {
      list: (params: ActivityParams = {}) => request<ActivityEvent[]>(`${BASE}/activity`, { query: params }),
    },

    versions: {
      list: (entityType: VersionEntity, entityId: ID) =>
        request<ContentVersion[]>(`${BASE}/versions`, { query: { entityType, entityId } }),
      restore: (versionId: ID) => send<{ ok: true }>('POST', `${BASE}/versions/${versionId}/restore`),
    },

    ideas: {
      list: () => request<Idea[]>(`${BASE}/ideas`),
      create: (input: IdeaCreateBody) => send<Idea>('POST', `${BASE}/ideas`, input),
      update: (id: ID, input: IdeaUpdateBody) => send<Idea>('PATCH', `${BASE}/ideas/${id}`, input),
      remove: (id: ID) => send<{ ok: true }>('DELETE', `${BASE}/ideas/${id}`),
      convertToProject: (id: ID) => send<Project>('POST', `${BASE}/ideas/${id}/convert-to-project`),
      convertToPost: (id: ID) => send<BlogPost>('POST', `${BASE}/ideas/${id}/convert-to-post`),
    },

    notifications: {
      list: () => request<AppNotification[]>(`${BASE}/notifications`),
      push: (input: { type?: AppNotification['type']; title: string; body?: string; link?: string | null }) =>
        send<AppNotification>('POST', `${BASE}/notifications`, input),
      markRead: (id: ID) => send<{ ok: true }>('POST', `${BASE}/notifications/${id}/read`),
      markAllRead: () => send<{ ok: true }>('POST', `${BASE}/notifications/read-all`),
      remove: (id: ID) => send<{ ok: true }>('DELETE', `${BASE}/notifications/${id}`),
    },

    dashboard: {
      get: () => request<DashboardPrefs>(`${BASE}/dashboard`),
      save: (prefs: DashboardPrefs) => send<DashboardPrefs>('PUT', `${BASE}/dashboard`, prefs),
      reset: () => send<DashboardPrefs>('POST', `${BASE}/dashboard/reset`),
    },

    stats: {
      overview: () => request<ContentStats>(`${BASE}/stats/overview`),
    },

    data: {
      /** Open in a new tab / anchor `href` to download the JSON export (cookies authenticate it). */
      exportUrl: `${BASE}/data/export`,
    },
  }
}

export type ConsoleApi = ReturnType<typeof useConsoleApi>
