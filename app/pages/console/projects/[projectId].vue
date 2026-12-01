<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { refDebounced } from '@vueuse/core'
import { Switch } from '~/components/ui/switch'
import { projectFormSchema, type ProjectFormValues } from '~~/shared/schemas'
import type { Project, ProjectStatus } from '~~/shared/types/console'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

const route = useRoute()
const id = computed(() => String(route.params.projectId))
const isNew = computed(() => id.value === 'new')

useConsoleHead(() => (isNew.value ? 'New project' : 'Edit project'), 'Edit a portfolio project in Arvy Console.')

const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()

const { data: project, error: loadError, status: loadStatus } = useConsoleProject(() => (isNew.value ? undefined : id.value))
const { data: technologies } = useConsoleTechnologies()
const { data: types } = useConsoleProjectTypes()

const blank = (): ProjectFormValues => ({
  title: '',
  slug: '',
  description: '',
  content: '',
  typeId: null,
  coverUrl: null,
  gallery: [],
  technologyIds: [],
  githubUrl: '',
  liveUrl: '',
  featured: false,
  rating: 0,
  seoTitle: '',
  seoDescription: '',
  status: 'draft',
})

const toValues = (item: Project): ProjectFormValues => ({
  title: item.title,
  slug: item.slug,
  description: item.description,
  content: item.content,
  typeId: item.typeId,
  coverUrl: item.coverUrl,
  gallery: item.gallery,
  technologyIds: item.technologyIds,
  githubUrl: item.githubUrl ?? '',
  liveUrl: item.liveUrl ?? '',
  featured: item.featured,
  rating: item.rating,
  seoTitle: item.seoTitle,
  seoDescription: item.seoDescription,
  status: item.status,
})

const { handleSubmit, values, setFieldValue, setErrors, resetForm, isSubmitting } = useForm({
  validationSchema: toTypedSchema(projectFormSchema),
  initialValues: blank(),
})

// Our own dirty flag: it can be cleared after a save without touching what is typed
const stable = (value: unknown) => JSON.stringify(value, Object.keys(value as object).sort())
const saved = ref(stable(blank()))
const dirty = computed(() => stable(values) !== saved.value)

function load(item: Project) {
  const next = toValues(item)
  resetForm({ values: next })
  saved.value = stable(next)
  loadedId = item.id
}

// Load once per project; a version restore refetches the project and reloads the form
let loadedId = ''
watch(
  project,
  (item) => {
    if (item && loadedId !== item.id) load(item)
  },
  { immediate: true },
)
watch(isNew, (value) => {
  if (value) {
    loadedId = ''
    resetForm({ values: blank() })
    saved.value = stable(blank())
  }
})

// Keep the slug following the title until it is edited by hand
watch(
  () => values.title,
  (next, previous) => {
    if (!values.slug || values.slug === slugifyClient(previous ?? '')) setFieldValue('slug', slugifyClient(next ?? ''))
  },
)

const saving = ref(false)

/** Saves the form. `nextStatus` also changes the status (publish, unpublish, archive). */
const submit = (nextStatus: ProjectStatus | null) =>
  handleSubmit(
    async (formValues) => {
      saving.value = true
      try {
        const body = { ...formValues, ...(nextStatus ? { status: nextStatus } : {}) }
        const result = isNew.value ? await api.projects.create(body) : await api.projects.update(id.value, body)

        load(result)
        await invalidate([CONSOLE_KEYS.projects, ...CONSOLE_SIDE_EFFECT_KEYS])
        toast.success('Content saved')

        if (isNew.value) await navigateTo(`/console/projects/${result.id}`, { replace: true })
      } catch (error) {
        if (!applyServerErrors(setErrors, error)) toast.error('Could not save project', apiErrorMessage(error))
      } finally {
        saving.value = false
      }
    },
    () => toast.error('Fix the highlighted fields'),
  )()

useUnsavedChanges(() => dirty.value)

const showPreview = ref(true)
const pickerOpen = ref(false)
const previewContent = refDebounced(computed(() => values.content ?? ''), 300)

const typeOptions = computed(() => [
  { value: '', label: 'Uncategorized' },
  ...(types.value ?? []).map((type) => ({ value: type.id, label: type.name })),
])

function toggleTechnology(techId: string) {
  const current = values.technologyIds ?? []
  setFieldValue('technologyIds', current.includes(techId) ? current.filter((item) => item !== techId) : [...current, techId])
}

const removeScreenshot = (index: number) =>
  setFieldValue('gallery', (values.gallery ?? []).filter((_, position) => position !== index))

const saveLabel = computed(() => (saving.value ? 'Saving…' : dirty.value ? 'Unsaved changes' : 'Saved'))
const isPublished = computed(() => values.status === 'published')
</script>

<template>
  <div v-if="!isNew && loadStatus === 'pending' && !project" class="skeleton h-96" />

  <div v-else-if="!isNew && loadError" class="py-12 text-center">Content not found.</div>

  <div v-else>
    <ConsolePageHeader eyebrow="PROJECT WORKSPACE" :title="isNew ? 'New project' : values.title || 'Untitled'">
      <template #actions>
        <Button variant="ghost" size="icon" aria-label="Back to content" @click="navigateTo('/console/projects')">
          <Icon name="lucide:arrow-left" class="size-4" />
        </Button>

        <span aria-live="polite" class="mr-2 text-xs text-muted-foreground">{{ saveLabel }}</span>

        <ConsoleVersionHistory entity-type="project" :entity-id="isNew ? undefined : id"
          @restored="loadedId = ''" />

        <Button variant="subtle" @click="showPreview = !showPreview">
          <Icon name="lucide:eye" class="size-4" /> Preview
        </Button>

        <Button variant="glass" :disabled="saving || isSubmitting" @click="submit(null)">
          <Icon name="lucide:save" class="size-4" /> Save
        </Button>

        <Button variant="gold" :disabled="saving || isSubmitting" @click="submit(isPublished ? 'draft' : 'published')">
          <Icon name="lucide:send" class="size-4" /> {{ isPublished ? 'Unpublish' : 'Publish' }}
        </Button>
      </template>
    </ConsolePageHeader>

    <form novalidate :class="['grid gap-8', showPreview && 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]']"
      @submit.prevent="submit(null)">
      <div class="min-w-0 space-y-6">
        <ConsoleSection title="Details">
          <AppField name="title" label="Title" html-for="project-title" required v-slot="{ componentField }">
            <Input id="project-title" v-bind="componentField" />
          </AppField>

          <AppField name="slug" label="Slug" html-for="project-slug" hint="Lowercase letters, numbers and hyphens"
            v-slot="{ componentField }">
            <Input id="project-slug" v-bind="componentField" />
          </AppField>

          <AppField name="description" label="Short description" html-for="project-description"
            v-slot="{ componentField }">
            <Textarea id="project-description" v-bind="componentField" rows="4" />
          </AppField>

          <AppField name="coverUrl" label="Cover image" v-slot="{ componentField }">
            <ConsoleImageField v-bind="componentField" />
          </AppField>
        </ConsoleSection>

        <ConsoleSection title="Case study">
          <AppField name="content" label="Content (Markdown)" v-slot="{ componentField }">
            <ConsoleMarkdownEditor v-bind="componentField" />
          </AppField>
        </ConsoleSection>

        <ConsoleSection title="Project settings">
          <ConsoleSelect label="Category" :model-value="values.typeId ?? ''" :options="typeOptions"
            @update:model-value="(value: string) => setFieldValue('typeId', value || null)" />

          <div>
            <p class="mb-2 text-sm text-muted-foreground">Technologies</p>

            <div class="flex flex-wrap gap-2">
              <Button v-for="tech in technologies" :key="tech.id" type="button" size="sm"
                :variant="values.technologyIds?.includes(tech.id) ? 'gold' : 'subtle'"
                @click="toggleTechnology(tech.id)">
                {{ tech.name }}
              </Button>
            </div>
          </div>

          <AppField name="githubUrl" label="GitHub URL" html-for="project-github" v-slot="{ componentField }">
            <Input id="project-github" type="url" v-bind="componentField" placeholder="https://github.com/…" />
          </AppField>

          <AppField name="liveUrl" label="Live URL" html-for="project-live" v-slot="{ componentField }">
            <Input id="project-live" type="url" v-bind="componentField" placeholder="https://" />
          </AppField>

          <div class="flex items-center justify-between text-sm">
            Featured project
            <Switch :model-value="values.featured" aria-label="Featured project"
              @update:model-value="(value: boolean) => setFieldValue('featured', value)" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div v-for="(url, index) in values.gallery" :key="`${url}${index}`" class="relative">
              <img :src="url" :alt="`Screenshot ${index + 1}`" class="aspect-video w-full rounded-md object-cover">

              <Button type="button" class="absolute right-1 top-1" size="icon-sm" variant="subtle"
                aria-label="Remove screenshot" @click="removeScreenshot(index)">
                <Icon name="lucide:x" class="size-4" />
              </Button>
            </div>

            <Button type="button" variant="glass" @click="pickerOpen = true">
              <Icon name="lucide:image-plus" class="size-4" /> Add screenshot
            </Button>
          </div>

          <Button type="button" variant="subtle" :disabled="saving" @click="submit('archived')">
            <Icon name="lucide:archive" class="size-4" /> Archive project
          </Button>
        </ConsoleSection>

        <ConsoleSection title="Search appearance">
          <AppField name="seoTitle" label="SEO title" html-for="project-seo-title" v-slot="{ componentField }">
            <Input id="project-seo-title" v-bind="componentField" />
          </AppField>

          <AppField name="seoDescription" label="SEO description" html-for="project-seo-description"
            v-slot="{ componentField }">
            <Textarea id="project-seo-description" v-bind="componentField" rows="3" />
          </AppField>
        </ConsoleSection>
      </div>

      <aside v-if="showPreview" class="min-w-0 border-l border-border pl-0 xl:pl-8">
        <div class="sticky top-24">
          <p class="label-mono mb-4">PORTFOLIO PREVIEW</p>

          <img v-if="values.coverUrl" :src="values.coverUrl" :alt="values.title"
            class="mb-6 aspect-video w-full rounded-lg object-cover">

          <h2 class="break-words font-display text-3xl font-semibold">{{ values.title || 'Untitled' }}</h2>
          <p class="mb-6 mt-3 text-muted-foreground">{{ values.description }}</p>

          <ConsoleMarkdown :content="previewContent" />
        </div>
      </aside>
    </form>

    <ConsoleImagePickerDialog v-model:open="pickerOpen"
      @select="(url) => setFieldValue('gallery', [...(values.gallery ?? []), url])" />
  </div>
</template>
