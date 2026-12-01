<script setup lang="ts">
const { data } = useConsoleActivity({ limit: 1000 })
const now = useConsoleNow(60_000)

// Fixed date until mounted, so the server and client render the same grid
const days = computed(() => buildHeatmap(data.value ?? [], now.value ?? new Date('2026-11-30T00:00:00Z')))
</script>

<template>
  <div>
    <div class="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto">
      <span v-for="day in days" :key="day.key" :title="`${day.key}: ${day.count} actions`"
        :class="['aspect-square min-w-2 rounded-sm', heatClass(day.count)]" />
    </div>

    <div class="mt-3 flex justify-between text-xs text-muted-foreground">
      <span>{{ data?.length ?? 0 }} recorded actions</span>
      <span>Last six months</span>
    </div>
  </div>
</template>
