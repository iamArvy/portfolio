<script setup lang="ts">
import type { TimerMode } from '~/composables/useFocusTimer'

const { prefs } = useConsoleDashboard()

const { mode, display, running, complete, sessions, setMode, toggle, reset } = useFocusTimer(
  () => prefs.value?.timer ?? { focus: 25, shortBreak: 5, longBreak: 15 },
)

const MODES: { id: TimerMode; label: string }[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'shortBreak', label: 'Short' },
  { id: 'longBreak', label: 'Long' },
]
</script>

<template>
  <div class="text-center">
    <div class="flex justify-center gap-1">
      <Button v-for="item in MODES" :key="item.id" size="sm" :variant="item.id === mode ? 'gold' : 'ghost'"
        @click="setMode(item.id)">
        {{ item.label }}
      </Button>
    </div>

    <p aria-live="off" class="my-7 font-mono text-5xl tabular-nums">{{ display }}</p>

    <div class="flex justify-center gap-2">
      <Button variant="gold" :aria-label="running ? 'Pause timer' : 'Start timer'" @click="toggle">
        <Icon :name="running ? 'lucide:pause' : 'lucide:play'" class="size-4" />
        {{ running ? 'Pause' : 'Start' }}
      </Button>

      <Button variant="subtle" size="icon" aria-label="Reset timer" @click="reset">
        <Icon name="lucide:rotate-ccw" class="size-4" />
      </Button>
    </div>

    <p class="mt-4 text-xs text-muted-foreground">
      {{ complete ? 'Session complete · ' : '' }}{{ sessions }} focus sessions
    </p>
  </div>
</template>
