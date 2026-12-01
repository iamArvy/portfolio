<script setup lang="ts">
/** Health and deployment widgets: the integrations are deferred, so these show a neutral state. */
const props = defineProps<{ kind: 'health' | 'deployment' }>()

const copy = computed(() =>
  props.kind === 'health'
    ? { text: 'Monitoring not connected', detail: 'HTTP — · Response — · Last checked —' }
    : { text: 'No deployment source connected', detail: 'No live data' },
)
</script>

<template>
  <div class="flex min-h-32 flex-col justify-center gap-3">
    <p class="text-sm text-muted-foreground">{{ copy.text }}</p>
    <p class="font-mono text-xs text-muted-foreground">{{ copy.detail }}</p>

    <Button as-child variant="subtle" class="self-start">
      <NuxtLink to="/" target="_blank">
        <Icon name="lucide:external-link" class="size-4" /> Open website
      </NuxtLink>
    </Button>
  </div>
</template>
