<script setup lang="ts">
import { cn } from '~/lib/utils'

defineProps<{
  class?: string
}>()
</script>

<template>
  <span :class="cn(
    'relative flex size-8 shrink-0 items-center justify-center rounded-full bg-gold-gradient font-display text-sm font-bold text-primary-foreground shadow-glow',
    $props.class,
  )
    " aria-hidden="true">
    <span class="absolute inset-1.25 rounded-full border-2 border-primary-foreground/80" />
    <span class="size-1.5 rounded-full bg-primary-foreground" />
  </span>
</template>