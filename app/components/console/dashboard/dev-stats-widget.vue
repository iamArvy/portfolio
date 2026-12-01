<script setup lang="ts">
const { data, status } = useConsoleStats()
const loading = computed(() => status.value === 'pending' && !data.value)
</script>

<template>
  <div v-if="loading || !data" class="grid gap-3 sm:grid-cols-3">
    <div v-for="i in 3" :key="i" class="skeleton h-32" />
  </div>

  <div v-else class="grid gap-5 sm:grid-cols-3">
    <div>
      <p class="mb-2 text-xs font-medium">Projects by type</p>
      <ConsoleDashboardBars :rows="data.projectsByType" />

      <p class="mb-2 mt-4 text-xs font-medium">Toolkit by category</p>
      <ConsoleDashboardBars :rows="data.technologiesByCategory" />
    </div>

    <div>
      <p class="mb-2 text-xs font-medium">Most used technologies</p>
      <ConsoleDashboardBars :rows="data.topTechnologies" />
    </div>

    <div>
      <p class="mb-2 text-xs font-medium">Recently updated</p>

      <ul class="space-y-1">
        <li v-for="item in data.recentlyUpdated" :key="item.id">
          <button type="button" class="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-glass"
            @click="navigateTo(item.kind === 'project' ? `/console/projects/${item.id}` : `/console/blog/${item.id}`)">
            <Icon :name="item.kind === 'project' ? 'lucide:folder-kanban' : 'lucide:book-open-text'"
              :class="item.kind === 'project' ? 'size-3.5 shrink-0 text-gold' : 'size-3.5 shrink-0 text-info'" />
            <span class="min-w-0 flex-1 truncate">{{ item.title }}</span>
            <span class="shrink-0 font-mono text-[10px] text-muted-foreground">{{ formatRelative(item.updatedAt) }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
