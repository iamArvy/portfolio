<script setup lang="ts">
const ACTIONS = [
  { label: 'New project', icon: 'lucide:folder-plus', to: '/console/projects/new' },
  { label: 'Write post', icon: 'lucide:pen-line', to: '/console/blog/new' },
  { label: 'Add tech', icon: 'lucide:layers', to: '/console/technologies?new=true' },
  { label: 'Upload media', icon: 'lucide:upload', to: '/console/media?upload=true' },
  { label: 'Edit homepage', icon: 'lucide:house', to: '/console/website?tab=homepage' },
  { label: 'Availability', icon: 'lucide:radio', to: '/console/website?tab=availability' },
  { label: 'Add idea', icon: 'lucide:lightbulb', to: '/console/ideas?new=true' },
  { label: 'Calendar', icon: 'lucide:calendar-days', to: '/console/calendar' },
]
</script>

<template>
  <div class="grid grid-cols-2 gap-2">
    <button v-for="action in ACTIONS" :key="action.label" type="button"
      class="group flex items-center gap-2 rounded-lg border border-border bg-glass px-3 py-2.5 text-left text-sm transition-all hover:border-gold/30 hover:bg-gold/5"
      @click="navigateTo(action.to)">
      <Icon :name="action.icon" class="size-4 text-muted-foreground transition-colors group-hover:text-gold" />
      <span class="truncate">{{ action.label }}</span>
    </button>
  </div>
</template>
