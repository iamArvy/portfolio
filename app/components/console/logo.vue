<script setup lang="ts">
withDefaults(
  defineProps<{
    collapsed?: boolean
  }>(),
  {
    collapsed: false,
  },
)
</script>

<template>
  <span class="flex items-center gap-2.5">
    <ConsoleLogoMark />

    <span v-if="!collapsed" class="flex flex-col leading-none">
      <span class="font-display text-sm font-semibold text-foreground">
        Arvy Console
      </span>

      <span class="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        v1 · workstation
      </span>
    </span>
  </span>
</template>