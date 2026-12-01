<script setup lang="ts">
/** Reusable media-library picker (single file). Used by project, blog, profile and SEO editors. */
const open = defineModel<boolean>('open', { default: false })

withDefaults(
  defineProps<{
    title?: string
    accept?: 'image' | 'document' | 'all'
  }>(),
  { title: 'Choose an image', accept: 'image' },
)

const emit = defineEmits<{ select: [url: string] }>()

function pick(url: string) {
  emit('select', url)
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-3xl border-border bg-popover">
      <DialogHeader>
        <DialogTitle class="font-display">{{ title }}</DialogTitle>
        <DialogDescription class="sr-only">Pick a file from the media library or upload a new one.</DialogDescription>
      </DialogHeader>

      <ConsoleImagePickerBody :accept="accept" @select="pick" @close="open = false" />
    </DialogContent>
  </Dialog>
</template>
