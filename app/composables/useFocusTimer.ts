import { computed, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useIntervalFn } from '@vueuse/core'

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak'

interface Durations {
  focus: number
  shortBreak: number
  longBreak: number
}

/**
 * Pomodoro logic for the dashboard's focus-timer widget. Durations are in minutes.
 *
 * The timer's state lives in Nuxt `useState`, so it survives the widget being unmounted
 * (navigating away and back). The ticking itself pauses while the widget is unmounted.
 */
export function useFocusTimer(durations: MaybeRefOrGetter<Durations>) {
  const minutesFor = (mode: TimerMode) => toValue(durations)[mode]

  const mode = useState<TimerMode>('console:timer:mode', () => 'focus')
  const seconds = useState<number>('console:timer:seconds', () => minutesFor('focus') * 60)
  const sessions = useState<number>('console:timer:sessions', () => 0)
  const touched = useState<boolean>('console:timer:touched', () => false)

  const { pause, resume, isActive } = useIntervalFn(
    () => {
      if (seconds.value <= 1) {
        seconds.value = 0
        pause()
        if (mode.value === 'focus') sessions.value++
        return
      }
      seconds.value--
    },
    1000,
    { immediate: false },
  )

  const display = computed(
    () => `${String(Math.floor(seconds.value / 60)).padStart(2, '0')}:${String(seconds.value % 60).padStart(2, '0')}`,
  )
  const complete = computed(() => seconds.value === 0)

  function setMode(next: TimerMode) {
    pause()
    touched.value = false
    mode.value = next
    seconds.value = minutesFor(next) * 60
  }

  function toggle() {
    if (isActive.value) {
      pause()
      return
    }
    if (seconds.value === 0) seconds.value = minutesFor(mode.value) * 60
    touched.value = true
    resume()
  }

  function reset() {
    pause()
    touched.value = false
    seconds.value = minutesFor(mode.value) * 60
  }

  // Pick up changed durations (e.g. after editing preferences) until the timer has been used.
  watch(
    () => minutesFor(mode.value),
    (minutes) => {
      if (!isActive.value && !touched.value) seconds.value = minutes * 60
    },
  )

  return { mode, seconds, display, running: isActive, complete, sessions, setMode, toggle, reset }
}
