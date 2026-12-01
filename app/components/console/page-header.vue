<script setup lang="ts">
import { cn } from '~/lib/utils'

defineProps<{
  eyebrow?: string
  title: string
  description?: string
  class?: string
}>()
</script>

<template>
  <header :class="cn('mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between', $props.class)">
    <div v-motion v-bind="fadeUp()" class="min-w-0">
      <p v-if="eyebrow" class="label-mono mb-2">{{ eyebrow }}</p>

      <h1 class="font-display text-2xl font-semibold tracking-tight text-foreground md:text-[1.75rem]">
        {{ title }}
      </h1>

      <p v-if="description" class="mt-1.5 max-w-2xl text-sm text-muted-foreground">{{ description }}</p>
    </div>

    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
