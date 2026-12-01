<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { TECH_CATEGORIES } from '~~/shared/constants/console'
import { technologyFormSchema, type TechnologyFormValues } from '~~/shared/schemas'
import type { Technology } from '~~/shared/types/console'

/** Add / edit technology. Pass `technology` to edit, nothing to create. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ technology?: Technology | null }>()

const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()

const blank = (): TechnologyFormValues => ({ name: '', category: 'Frontend', description: '', icon: '', websiteUrl: '' })

const { handleSubmit, resetForm, setErrors, isSubmitting } = useForm({
  validationSchema: toTypedSchema(technologyFormSchema),
  initialValues: blank(),
})

// Load the technology (or a blank form) each time the dialog opens
watch(open, (isOpen) => {
  if (!isOpen) return
  const tech = props.technology
  resetForm({
    values: tech
      ? {
        name: tech.name,
        category: tech.category ?? 'Frontend',
        description: tech.description,
        icon: tech.icon ?? '',
        websiteUrl: tech.websiteUrl ?? '',
      }
      : blank(),
  })
})

const onSubmit = handleSubmit(
  async (values) => {
    try {
      if (props.technology) await api.technologies.update(props.technology.id, values)
      else await api.technologies.create(values)

      await invalidate([CONSOLE_KEYS.technologies, ...CONSOLE_SIDE_EFFECT_KEYS])
      toast.success('Technology saved')
      open.value = false
    } catch (error) {
      if (!applyServerErrors(setErrors, error)) toast.error('Could not save technology', apiErrorMessage(error))
    }
  },
  () => toast.error('Fix the highlighted fields'),
)
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{{ technology ? 'Edit technology' : 'Add technology' }}</DialogTitle>
        <DialogDescription class="sr-only">Technology name, category, description, icon and website.</DialogDescription>
      </DialogHeader>

      <form class="space-y-4" novalidate @submit.prevent="onSubmit">
        <AppField name="name" label="Name" html-for="tech-name" required v-slot="{ componentField }">
          <Input id="tech-name" v-bind="componentField" />
        </AppField>

        <AppField name="category" label="Category" html-for="tech-category" required v-slot="{ componentField }">
          <ConsoleSelect id="tech-category" v-bind="componentField" :options="TECH_CATEGORIES" />
        </AppField>

        <AppField name="description" label="Description" html-for="tech-description" v-slot="{ componentField }">
          <Textarea id="tech-description" v-bind="componentField" rows="3" />
        </AppField>

        <AppField name="icon" label="Icon (Iconify ID or image URL)" html-for="tech-icon"
          hint="For example logos:vue or https://…/logo.svg" v-slot="{ componentField }">
          <Input id="tech-icon" v-bind="componentField" />
        </AppField>

        <AppField name="websiteUrl" label="Website URL" html-for="tech-website" v-slot="{ componentField }">
          <Input id="tech-website" type="url" v-bind="componentField" placeholder="https://" />
        </AppField>

        <Button type="submit" variant="gold" :disabled="isSubmitting">
          <Spinner v-if="isSubmitting" /> Save technology
        </Button>
      </form>
    </DialogContent>
  </Dialog>
</template>
