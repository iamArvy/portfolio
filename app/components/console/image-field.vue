<script setup lang="ts">
import { cn } from '~/lib/utils'

/** Image field: preview + choose/clear. `v-model` is the image URL. */
const model = defineModel<string | null>({ default: null })

withDefaults(
  defineProps<{
    label?: string
    aspect?: string
    class?: string
  }>(),
  { aspect: 'aspect-video' },
)

const open = ref(false)
</script>

<template>
  <div :class="$props.class">
    <p v-if="label" class="label-mono mb-2">{{ label }}</p>

    <div :class="cn('group relative overflow-hidden rounded-lg border border-border bg-surface', aspect)">
      <img v-if="model" :src="model" alt="" class="size-full object-cover">

      <button v-else type="button"
        class="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        @click="open = true">
        <Icon name="lucide:image" class="size-6" />
        <span class="text-xs">Choose from media library</span>
      </button>

      <div v-if="model"
        class="absolute inset-0 flex items-center justify-center gap-2 bg-background/70 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
        <Button size="sm" variant="glass" type="button" @click="open = true">Replace</Button>
        <Button size="sm" variant="ghost" type="button" aria-label="Remove image" @click="model = null">
          <Icon name="lucide:x" class="size-4" />
        </Button>
      </div>
    </div>

    <ConsoleImagePickerDialog v-model:open="open" @select="(url) => (model = url)" />
  </div>
</template>
