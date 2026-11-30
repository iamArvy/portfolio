import { ref, toValue, watch, onScopeDispose, type MaybeRefOrGetter, type WatchSource } from 'vue'

export type AutosaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error'

interface AutosaveOptions {
  /** Debounce in ms (default 1500). */
  delay?: number
  /** Pause autosave (e.g. until the form has loaded, or while the post is published). */
  enabled?: MaybeRefOrGetter<boolean>
}

/**
 * Debounced autosave for editors. Watches `source` deeply; after `delay` ms without changes it
 * calls `save` with the latest value. Changes made while a save is running are saved afterwards.
 */
export function useAutosave<T>(source: WatchSource<T>, save: (value: T) => Promise<unknown>, options: AutosaveOptions = {}) {
  const status = ref<AutosaveStatus>('idle')
  const lastSavedAt = ref<Date | null>(null)

  let latest: T
  let dirty = false
  let running = false
  let timer: ReturnType<typeof setTimeout> | undefined

  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(run, options.delay ?? 1500)
  }

  async function run() {
    if (!dirty) return
    if (running) return // the running save re-schedules itself when it finishes

    running = true
    dirty = false
    status.value = 'saving'

    try {
      await save(latest)
      lastSavedAt.value = new Date()
      status.value = dirty ? 'pending' : 'saved'
    } catch {
      status.value = 'error'
      dirty = true // keep the change so the next edit or flush retries it
    } finally {
      running = false
      if (dirty && status.value !== 'error') schedule()
    }
  }

  watch(
    source,
    (value) => {
      if (!toValue(options.enabled ?? true)) return
      latest = value
      dirty = true
      status.value = 'pending'
      schedule()
    },
    { deep: true },
  )

  /** Save right now (e.g. before navigating away or publishing). */
  async function flush() {
    clearTimeout(timer)
    await run()
  }

  onScopeDispose(() => clearTimeout(timer))

  return { status, lastSavedAt, flush }
}
