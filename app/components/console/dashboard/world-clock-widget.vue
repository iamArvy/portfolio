<script setup lang="ts">
import { COMMON_TIMEZONES, DEFAULT_TIMEZONE_TO_ADD, formatClock, prettyTimezone } from '~/constants/console/dashboard'

const { prefs, update } = useConsoleDashboard()
const now = useConsoleNow()
const zone = ref<string>(DEFAULT_TIMEZONE_TO_ADD)

const timezones = computed(() => prefs.value?.timezones ?? [])

const remove = (name: string) => update((p) => ({ ...p, timezones: p.timezones.filter((t) => t !== name) }))
const add = () => {
  if (timezones.value.includes(zone.value)) return
  update((p) => ({ ...p, timezones: [...p.timezones, zone.value] }))
}
</script>

<template>
  <div class="space-y-3">
    <div v-for="name in timezones" :key="name" class="flex items-center gap-2 border-b border-border pb-2">
      <div class="min-w-0 flex-1">
        <p class="truncate text-xs text-muted-foreground">{{ prettyTimezone(name) }}</p>
        <p class="font-mono text-xl tabular-nums">{{ formatClock(now, name) }}</p>
      </div>

      <Button :aria-label="`Remove ${name}`" size="icon-sm" variant="ghost" @click="remove(name)">
        <Icon name="lucide:x" class="size-4" />
      </Button>
    </div>

    <div class="flex gap-2">
      <select v-model="zone" aria-label="Time zone"
        class="min-w-0 flex-1 rounded border border-input bg-background text-xs">
        <option v-for="name in COMMON_TIMEZONES" :key="name" :value="name">{{ name }}</option>
      </select>

      <Button variant="subtle" size="icon-sm" aria-label="Add time zone" @click="add">
        <Icon name="lucide:plus" class="size-4" />
      </Button>
    </div>
  </div>
</template>
