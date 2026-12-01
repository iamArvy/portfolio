<script setup lang="ts">
const { data, status } = useConsoleStats()
const loading = computed(() => status.value === 'pending' && !data.value)

interface StatItem {
  label: string
  value: number | null
  hint?: string
  to: string
}

const items = computed<StatItem[]>(() => [
  { label: 'Projects', value: data.value?.projects.total ?? null, to: '/console/projects' },
  { label: 'Published', value: data.value?.projects.published ?? null, to: '/console/projects' },
  { label: 'Draft projects', value: data.value?.projects.draft ?? null, to: '/console/projects' },
  { label: 'Posts live', value: data.value?.posts.published ?? null, to: '/console/blog' },
  {
    label: 'Draft articles',
    value: data.value ? data.value.posts.draft + data.value.posts.scheduled : null,
    to: '/console/blog',
  },
  { label: 'Toolkit', value: data.value?.technologies.total ?? null, to: '/console/technologies' },
  { label: 'Visitors', value: null, hint: 'Connect analytics', to: '/console/analytics' },
  { label: 'Page views', value: null, hint: 'Connect analytics', to: '/console/analytics' },
])
</script>

<template>
  <div
    class="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4 xl:grid-cols-8">
    <NuxtLink v-for="item in items" :key="item.label" :to="item.to"
      class="group bg-surface px-4 py-3 transition-colors hover:bg-surface-raised">
      <p class="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{{ item.label }}</p>

      <div v-if="loading && item.value === null && !item.hint" class="skeleton mt-2 h-7 w-10" />

      <p v-else-if="item.value === null" class="mt-1.5 flex items-baseline gap-1.5">
        <span class="font-display text-2xl font-semibold text-muted-foreground/50">—</span>
        <span class="truncate text-[10px] text-muted-foreground group-hover:text-gold">{{ item.hint }}</span>
      </p>

      <p v-else class="mt-1.5 font-display text-2xl font-semibold tabular-nums">{{ item.value }}</p>
    </NuxtLink>
  </div>
</template>
