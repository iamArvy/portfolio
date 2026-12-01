import { computed, watch } from 'vue'
import type { DashboardPrefs, WidgetKind, WidgetSize } from '~~/shared/types/console'

/**
 * Dashboard layout and preferences. The working copy lives in Nuxt `useState`, so every widget
 * (world clock, scratchpad, focus timer...) shares it without props. Edits apply instantly and
 * are saved to the API in the background.
 */
export function useConsoleDashboard() {
  const api = useConsoleApi()
  const query = useConsoleDashboardPrefs()
  const prefs = useState<DashboardPrefs | null>('console:dashboard-prefs', () => null)
  let inflight = 0

  // Adopt server data on load and refresh, but never clobber an edit that is still being saved.
  watch(
    () => query.data.value,
    (data) => {
      if (data && inflight === 0) prefs.value = data
    },
    { immediate: true },
  )

  const persist = useConsoleMutation((next: DashboardPrefs) => api.dashboard.save(next), {
    silent: true,
    sideEffects: false,
    invalidate: [CONSOLE_KEYS.dashboard],
  })

  async function save(next: DashboardPrefs) {
    prefs.value = next
    inflight++
    try {
      await persist.mutate(next)
    } finally {
      inflight--
    }
  }

  const update = (change: (current: DashboardPrefs) => DashboardPrefs) => {
    if (prefs.value) return save(change(prefs.value))
  }

  const setVisible = (id: WidgetKind, visible: boolean) =>
    update((p) => ({ ...p, widgets: p.widgets.map((w) => (w.id === id ? { ...w, visible } : w)) }))

  const resize = (id: WidgetKind, size: WidgetSize) =>
    update((p) => ({ ...p, widgets: p.widgets.map((w) => (w.id === id ? { ...w, size } : w)) }))

  /** `visibleIds` is the new order of the visible widgets; hidden widgets keep their slots. */
  const reorder = (visibleIds: WidgetKind[]) =>
    update((p) => {
      const byId = new Map(p.widgets.map((w) => [w.id, w]))
      const queue = visibleIds.filter((id) => byId.get(id)?.visible)
      return { ...p, widgets: p.widgets.map((w) => (w.visible ? byId.get(queue.shift() ?? w.id)! : w)) }
    })

  async function reset() {
    prefs.value = await api.dashboard.reset()
  }

  return { prefs, ready: computed(() => !!prefs.value), save, update, setVisible, resize, reorder, reset }
}
