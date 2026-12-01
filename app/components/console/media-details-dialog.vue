<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { mediaUpdateSchema } from '~~/shared/schemas'
import type { MediaAsset } from '~~/shared/types/console'
import * as z from 'zod'

/** Edit a file's name and alt text, and see where it is used. Closes when `asset` is cleared. */
const props = defineProps<{ asset: MediaAsset | null }>()
const emit = defineEmits<{ close: [] }>()

const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()

const schema = mediaUpdateSchema.required({ filename: true, alt: true }).extend({ alt: z.string().trim().max(300) })

const { handleSubmit, resetForm, setErrors, isSubmitting } = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: { filename: '', alt: '' },
})

const usage = ref<{ kind: string; label: string; link: string }[]>([])

watch(
  () => props.asset,
  async (asset) => {
    if (!asset) return
    resetForm({ values: { filename: asset.filename, alt: asset.alt } })
    usage.value = []
    usage.value = await api.media.usage(asset.id).catch(() => [])
  },
  { immediate: true },
)

const onSubmit = handleSubmit(
  async (values) => {
    if (!props.asset) return
    try {
      await api.media.update(props.asset.id, values)
      await invalidate([CONSOLE_KEYS.media, ...CONSOLE_SIDE_EFFECT_KEYS])
      toast.success('File details saved')
      emit('close')
    } catch (error) {
      if (!applyServerErrors(setErrors, error)) toast.error('Could not save file', apiErrorMessage(error))
    }
  },
  () => toast.error('Fix the highlighted fields'),
)
</script>

<template>
  <Dialog :open="!!asset" @update:open="(value: boolean) => !value && emit('close')">
    <DialogContent class="max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>File details</DialogTitle>
        <DialogDescription class="sr-only">Edit the file name and alt text.</DialogDescription>
      </DialogHeader>

      <img v-if="asset?.mimeType.startsWith('image/')" :src="asset.url" :alt="asset.alt"
        class="max-h-64 w-full object-contain">

      <form class="space-y-4" novalidate @submit.prevent="onSubmit">
        <AppField name="filename" label="Filename" html-for="media-filename" required v-slot="{ componentField }">
          <Input id="media-filename" v-bind="componentField" />
        </AppField>

        <AppField name="alt" label="Alt text" html-for="media-alt"
          hint="Describe the image for screen readers and search engines." v-slot="{ componentField }">
          <Input id="media-alt" v-bind="componentField" />
        </AppField>

        <div class="space-y-1 text-xs text-muted-foreground">
          <p>Used in {{ pluralize(usage.length, 'place') }}</p>
          <p v-for="(item, index) in usage" :key="index">{{ item.kind }} · {{ item.label }}</p>
        </div>

        <Button type="submit" variant="gold" :disabled="isSubmitting">
          <Spinner v-if="isSubmitting" /> Save file details
        </Button>
      </form>
    </DialogContent>
  </Dialog>
</template>
