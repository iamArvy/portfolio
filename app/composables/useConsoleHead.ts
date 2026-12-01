import { toValue, type MaybeRefOrGetter } from 'vue'

/** Page title and meta for console pages (same pattern as the login page); never indexed. */
export function useConsoleHead(title: MaybeRefOrGetter<string>, description?: MaybeRefOrGetter<string>) {
  const full = computed(() => `${toValue(title)} · Arvy Console`)
  const summary = computed(() => (description ? toValue(description) : `${toValue(title)} in Arvy Console.`))

  useHead({
    title: full,
    titleTemplate: '%s',
    meta: [
      { name: 'description', content: summary },
      { name: 'robots', content: 'noindex, nofollow' },
      { property: 'og:title', content: full },
      { property: 'og:description', content: summary },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  })
}
