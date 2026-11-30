import { toValue, type MaybeRefOrGetter } from 'vue'
import { useEventListener } from '@vueuse/core'

/** Warns before leaving the page (route change, tab close, refresh) while `dirty` is true. */
export function useUnsavedChanges(
  dirty: MaybeRefOrGetter<boolean>,
  message = 'You have unsaved changes. Leave without saving?',
) {
  onBeforeRouteLeave(() => {
    if (toValue(dirty) && !window.confirm(message)) return false
  })

  if (import.meta.client) {
    useEventListener(window, 'beforeunload', (event: BeforeUnloadEvent) => {
      if (!toValue(dirty)) return
      event.preventDefault()
      event.returnValue = ''
    })
  }
}
