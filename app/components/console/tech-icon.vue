<script setup lang="ts">
import { cn } from '~/lib/utils'

const props = defineProps<{
  /** Iconify id ("logos:vue"), an image URL, or null for initials. */
  icon: string | null
  name: string
  class?: string
}>()

const isUrl = computed(() => !!props.icon && /^(https?:|data:|\/)/.test(props.icon))
const isIconify = computed(() => !!props.icon && !isUrl.value && props.icon.includes(':'))
</script>

<template>
  <img v-if="isUrl" :src="icon!" alt="" loading="lazy" :class="cn('size-5 object-contain', $props.class)">

  <Icon v-else-if="isIconify" :name="icon!" :class="cn('size-5', $props.class)" />

  <span v-else
    :class="cn('flex size-5 items-center justify-center rounded bg-glass font-mono text-[10px] font-semibold text-gold', $props.class)">
    {{ name.slice(0, 2) }}
  </span>
</template>
