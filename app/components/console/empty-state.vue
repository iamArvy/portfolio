<script setup lang="ts">
import { cn } from '~/lib/utils'

defineProps<{
  /** Iconify id, e.g. "lucide:folder-kanban" */
  icon: string
  title: string
  description?: string
  class?: string
}>()
</script>

<template>
  <div
    :class="cn('flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-14 text-center', $props.class)">
    <div class="relative mb-4">
      <div class="absolute inset-0 -m-3 rounded-full border border-dashed border-gold/20" />
      <div class="flex size-11 items-center justify-center rounded-full bg-glass text-gold">
        <Icon :name="icon" class="size-5" />
      </div>
    </div>

    <h3 class="font-display text-base font-semibold text-foreground">{{ title }}</h3>
    <p v-if="description" class="mt-1.5 max-w-sm text-sm text-muted-foreground">{{ description }}</p>

    <div v-if="$slots.action" class="mt-5">
      <slot name="action" />
    </div>
  </div>
</template>
