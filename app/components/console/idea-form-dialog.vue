<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { IDEA_CATEGORIES, IDEA_PRIORITIES, IDEA_STATUSES } from '~~/shared/constants/console'
import { ideaFormSchema, type IdeaFormValues } from '~~/shared/schemas'
import type { Idea } from '~~/shared/types/console'

/** Capture / edit an idea. Pass `idea` to edit, nothing to create. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ idea?: Idea | null }>()

const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()

const blank = (): IdeaFormValues => ({
  title: '',
  description: '',
  category: 'Project',
  tags: [],
  priority: 'medium',
  status: 'inbox',
  pinned: false,
})

const { handleSubmit, resetForm, setErrors, isSubmitting } = useForm({
  validationSchema: toTypedSchema(ideaFormSchema),
  initialValues: blank(),
})

watch(open, (isOpen) => {
  if (!isOpen) return
  const idea = props.idea
  resetForm({
    values: idea
      ? {
        title: idea.title,
        description: idea.description,
        category: idea.category,
        tags: idea.tags,
        priority: idea.priority,
        status: idea.status,
        pinned: idea.pinned,
      }
      : blank(),
  })
})

const onSubmit = handleSubmit(
  async (values) => {
    try {
      if (props.idea) await api.ideas.update(props.idea.id, values)
      else await api.ideas.create(values)

      await invalidate([CONSOLE_KEYS.ideas, ...CONSOLE_SIDE_EFFECT_KEYS])
      toast.success('Idea saved')
      open.value = false
    } catch (error) {
      if (!applyServerErrors(setErrors, error)) toast.error('Could not save idea', apiErrorMessage(error))
    }
  },
  () => toast.error('Fix the highlighted fields'),
)
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{{ idea ? 'Edit idea' : 'Capture an idea' }}</DialogTitle>
        <DialogDescription class="sr-only">Idea title, notes, category, priority, status and tags.</DialogDescription>
      </DialogHeader>

      <form class="space-y-4" novalidate @submit.prevent="onSubmit">
        <AppField name="title" label="Title" html-for="idea-title" required v-slot="{ componentField }">
          <Input id="idea-title" v-bind="componentField" />
        </AppField>

        <AppField name="description" label="Notes (Markdown)" html-for="idea-description" v-slot="{ componentField }">
          <Textarea id="idea-description" v-bind="componentField" rows="4" />
        </AppField>

        <div class="grid grid-cols-2 gap-3">
          <AppField name="category" label="Category" html-for="idea-category" required v-slot="{ componentField }">
            <ConsoleSelect id="idea-category" v-bind="componentField" :options="IDEA_CATEGORIES" />
          </AppField>

          <AppField name="priority" label="Priority" html-for="idea-priority" required v-slot="{ componentField }">
            <ConsoleSelect id="idea-priority" v-bind="componentField" :options="IDEA_PRIORITIES" />
          </AppField>
        </div>

        <AppField name="status" label="Status" html-for="idea-status" required v-slot="{ componentField }">
          <ConsoleSelect id="idea-status" v-bind="componentField" :options="IDEA_STATUSES" />
        </AppField>

        <AppField name="tags" label="Tags (comma separated)" v-slot="{ componentField }">
          <ConsoleTagsInput v-bind="componentField" />
        </AppField>

        <Button type="submit" variant="gold" :disabled="isSubmitting">
          <Spinner v-if="isSubmitting" /> Save idea
        </Button>
      </form>
    </DialogContent>
  </Dialog>
</template>
