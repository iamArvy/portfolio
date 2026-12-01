<script setup lang="ts">
import { cn } from '~/lib/utils'

/**
 * Renders a markdown string with the portfolio's article typography (.prose-arvy).
 * Uses <MDC> from @nuxtjs/mdc, the renderer behind @nuxt/content (see Manual steps).
 */
defineProps<{ content: string; class?: string }>()
</script>

<template>
  <div :class="cn('prose-arvy', $props.class)">
    <MDC :value="content" tag="div" />
  </div>
</template>
