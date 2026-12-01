<script setup lang="ts">
import { cn } from '~/lib/utils'
import type { PostStatus, ProjectStatus } from '~~/shared/types/console'

defineProps<{ status: ProjectStatus | PostStatus }>()

// Your Badge only has default/secondary/destructive/outline, so the status colours are classes.
const MAP = {
  published: { label: 'Published', class: 'border-success/25 bg-success/10 text-success' },
  draft: { label: 'Draft', class: 'border-border bg-glass text-muted-foreground' },
  archived: { label: 'Archived', class: 'border-warning/25 bg-warning/10 text-warning' },
  scheduled: { label: 'Scheduled', class: 'border-info/25 bg-info/10 text-info' },
} as const
</script>

<template>
  <Badge variant="outline" :class="cn('gap-1.5', MAP[status].class)">
    <span class="size-1.5 rounded-full bg-current" />
    {{ MAP[status].label }}
  </Badge>
</template>
