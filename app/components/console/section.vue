<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="space-y-4 border-b border-border pb-6">
    <h2 class="font-display text-base font-medium">{{ title }}</h2>
    <slot />
  </section>
</template>
