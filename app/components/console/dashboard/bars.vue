<script setup lang="ts">
const props = defineProps<{ rows: { name: string; count: number }[] }>()

const max = computed(() => Math.max(1, ...props.rows.map((row) => row.count)))
</script>

<template>
  <ul class="space-y-1.5">
    <li v-for="row in rows" :key="row.name" class="grid grid-cols-[88px_1fr_24px] items-center gap-2 text-xs">
      <span class="truncate text-muted-foreground">{{ row.name }}</span>

      <span class="h-1.5 overflow-hidden rounded-full bg-glass">
        <span class="block h-full rounded-full bg-gold-gradient" :style="{ width: `${(row.count / max) * 100}%` }" />
      </span>

      <span class="text-right font-mono tabular-nums">{{ row.count }}</span>
    </li>
  </ul>
</template>
