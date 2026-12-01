<script setup lang="ts">
import type { ActivityEntity } from '~~/shared/types/console'

const ICONS: Record<ActivityEntity, string> = {
  project: 'lucide:folder-kanban',
  post: 'lucide:book-open-text',
  technology: 'lucide:layers',
  settings: 'lucide:house',
  media: 'lucide:upload',
  idea: 'lucide:lightbulb',
  deployment: 'lucide:rocket',
}

const { data, status } = useConsoleActivity({ limit: 8 })
const loading = computed(() => status.value === 'pending' && !data.value)
</script>

<template>
  <div v-if="loading" class="space-y-2">
    <div v-for="i in 5" :key="i" class="skeleton h-9" />
  </div>

  <div v-else-if="!data?.length" class="flex h-full min-h-40 flex-col items-center justify-center text-center">
    <p class="text-sm text-muted-foreground">Nothing recorded yet.</p>
    <p class="mt-1 max-w-xs text-xs text-muted-foreground/70">
      Every create, edit, publish and upload you make will appear here.
    </p>
  </div>

  <div v-else class="flex h-full flex-col">
    <ol
      class="relative space-y-0.5 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-border">
      <li v-for="event in data" :key="event.id">
        <button type="button" :disabled="!event.link"
          class="relative flex w-full items-center gap-3 rounded-md py-1.5 pr-2 text-left transition-colors enabled:hover:bg-glass"
          @click="event.link && navigateTo(event.link)">
          <span
            class="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface">
            <Icon :name="ICONS[event.entityType]" class="size-3.5 text-gold" />
          </span>

          <span class="min-w-0 flex-1 truncate text-sm">{{ event.description }}</span>
          <span class="shrink-0 font-mono text-[10px] text-muted-foreground">{{ formatRelative(event.createdAt) }}</span>
        </button>
      </li>
    </ol>

    <NuxtLink to="/console/activity" class="mt-auto pt-3 font-mono text-[11px] text-muted-foreground hover:text-gold">
      view full history →
    </NuxtLink>
  </div>
</template>
