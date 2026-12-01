import { onMounted, ref } from 'vue'
import { useIntervalFn } from '@vueuse/core'

/**
 * Current time that ticks every `interval` ms. It is `null` until the component has mounted,
 * so server and client render the same placeholder (no hydration mismatch).
 */
export function useConsoleNow(interval = 1000) {
  const now = ref<Date | null>(null)

  const { resume } = useIntervalFn(
    () => {
      now.value = new Date()
    },
    interval,
    { immediate: false },
  )

  onMounted(() => {
    now.value = new Date()
    resume()
  })

  return now
}
