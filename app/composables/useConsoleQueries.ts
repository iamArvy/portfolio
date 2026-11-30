import { toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import type { ID, VersionEntity } from '~~/shared/types/console'
import type { ActivityParams, MediaListParams, PostListParams, ProjectListParams } from '~/types/api'
import type { GithubEvent, GithubProfile, GithubRepo } from '~/types/github'

/**
 * Live console query keys (reference counted), kept in Nuxt `useState` so mutations can refresh
 * queries by key prefix. Only the client registers keys; the server never needs them.
 */
const useLiveQueryKeys = () => useState<Record<string, number>>('console:query-keys', () => ({}))

/**
 * Returns `invalidate(prefixes)`: refreshes every mounted console query whose key equals or
 * starts with a prefix, using Nuxt's own `refreshNuxtData`. Call it at the top of setup.
 */
export function useConsoleInvalidate() {
  const nuxtApp = useNuxtApp()
  const live = useLiveQueryKeys()

  return async function invalidate(prefixes: string[]) {
    const keys = Object.keys(live.value).filter((key) =>
      prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}:`)),
    )

    if (!keys.length) return

    // runWithContext keeps the Nuxt instance available when called after an await.
    await nuxtApp.runWithContext(() => refreshNuxtData(keys))
  }
}

interface QueryOptions {
  /** Re-fetch on this interval (ms), client only. */
  interval?: number
  /** Set false for browser-only sources such as the GitHub API. */
  server?: boolean
}

function useConsoleQuery<T>(key: () => string, handler: () => Promise<T>, options: QueryOptions = {}) {
  const keyRef = computed(key)

  if (import.meta.client) {
    const live = useLiveQueryKeys()

    const retain = (value: string) => {
      live.value = { ...live.value, [value]: (live.value[value] ?? 0) + 1 }
    }
    const release = (value: string) => {
      const { [value]: count = 0, ...rest } = live.value
      live.value = count > 1 ? { ...rest, [value]: count - 1 } : rest
    }

    // Keys are reactive (params change), so move the registration along with them.
    watch(
      keyRef,
      (next, previous) => {
        if (previous) release(previous)
        retain(next)
      },
      { immediate: true },
    )

    if (getCurrentScope()) onScopeDispose(() => release(keyRef.value))
  }

  const query = useAsyncData<T>(keyRef, handler, { server: options.server ?? true })

  if (options.interval && import.meta.client) {
    useIntervalFn(() => query.refresh(), options.interval)
  }

  return query
}

const json = (value: unknown) => JSON.stringify(value ?? {})

// ---- content ---------------------------------------------------------

export function useConsoleProjects(params: MaybeRefOrGetter<ProjectListParams> = {}) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => `${CONSOLE_KEYS.projects}:list:${json(toValue(params))}`,
    () => api.projects.list(toValue(params)),
  )
}

/** `null` data when no id is given (e.g. the "new project" screen). */
export function useConsoleProject(id: MaybeRefOrGetter<ID | undefined>) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => CONSOLE_KEYS.project(toValue(id) ?? 'none'),
    async () => {
      const value = toValue(id)
      return value ? await api.projects.get(value) : null
    },
  )
}

export function useConsoleProjectTypes() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.projectTypes, () => api.projectTypes.list())
}

export function useConsoleTechnologies() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.technologies, () => api.technologies.list())
}

export function useConsolePosts(params: MaybeRefOrGetter<PostListParams> = {}) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => `${CONSOLE_KEYS.posts}:list:${json(toValue(params))}`,
    () => api.posts.list(toValue(params)),
  )
}

export function useConsolePost(id: MaybeRefOrGetter<ID | undefined>) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => CONSOLE_KEYS.post(toValue(id) ?? 'none'),
    async () => {
      const value = toValue(id)
      return value ? await api.posts.get(value) : null
    },
  )
}

export function useConsoleTags() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.postTags, () => api.posts.tags())
}

export function useConsoleSettings() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.settings, () => api.settings.get())
}

export function useConsoleMedia(params: MaybeRefOrGetter<MediaListParams> = {}) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => `${CONSOLE_KEYS.media}:list:${json(toValue(params))}`,
    () => api.media.list(toValue(params)),
  )
}

// ---- insights & workspace -----------------------------------------------

export function useConsoleActivity(params: MaybeRefOrGetter<ActivityParams> = {}) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => `${CONSOLE_KEYS.activity}:list:${json(toValue(params))}`,
    () => api.activity.list(toValue(params)),
  )
}

export function useConsoleVersions(entityType: MaybeRefOrGetter<VersionEntity>, entityId: MaybeRefOrGetter<ID | undefined>) {
  const api = useConsoleApi()
  return useConsoleQuery(
    () => `${CONSOLE_KEYS.versions}:${toValue(entityType)}:${toValue(entityId) ?? 'none'}`,
    async () => {
      const id = toValue(entityId)
      return id ? await api.versions.list(toValue(entityType), id) : []
    },
  )
}

export function useConsoleIdeas() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.ideas, () => api.ideas.list())
}

/** Polls every minute, like the source's bell. */
export function useConsoleNotifications() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.notifications, () => api.notifications.list(), { interval: 60_000 })
}

export function useConsoleDashboardPrefs() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.dashboard, () => api.dashboard.get())
}

export function useConsoleStats() {
  const api = useConsoleApi()
  return useConsoleQuery(() => CONSOLE_KEYS.stats, () => api.stats.overview())
}

// ---- GitHub (public API, browser only; reuses the existing useGithubAPI) -------------

export function useConsoleGithubProfile() {
  const github = useGithubAPI()
  return useConsoleQuery<GithubProfile>(() => `${CONSOLE_KEYS.github}:profile`, () => github.profile(), { server: false })
}

export function useConsoleGithubRepos() {
  const github = useGithubAPI()
  return useConsoleQuery<GithubRepo[]>(() => `${CONSOLE_KEYS.github}:repos`, () => github.repos(), { server: false })
}

export function useConsoleGithubEvents() {
  const github = useGithubAPI()
  return useConsoleQuery<GithubEvent[]>(() => `${CONSOLE_KEYS.github}:events`, () => github.events(), { server: false })
}
