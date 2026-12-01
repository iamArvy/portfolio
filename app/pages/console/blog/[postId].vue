<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { refDebounced } from '@vueuse/core'
import * as z from 'zod'
import { postFormSchema, type PostFormValues } from '~~/shared/schemas'
import type { BlogPost, PostStatus } from '~~/shared/types/console'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

const route = useRoute()
const id = computed(() => String(route.params.postId))
const isNew = computed(() => id.value === 'new')

useConsoleHead(() => (isNew.value ? 'New article' : 'Edit article'), 'Edit a blog article in Arvy Console.')

const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()

const { data: post, error: loadError, status: loadStatus } = useConsolePost(() => (isNew.value ? undefined : id.value))

// The editor form is the API form plus the local "scheduled for" date/time input
const editorSchema = postFormSchema.extend({ scheduledLocal: z.string() })
type EditorValues = PostFormValues & { scheduledLocal: string }

const blank = (): EditorValues => ({
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverUrl: null,
  tags: [],
  seoTitle: '',
  seoDescription: '',
  status: 'draft',
  scheduledLocal: '',
})

const toValues = (item: BlogPost): EditorValues => ({
  title: item.title,
  slug: item.slug,
  excerpt: item.excerpt,
  content: item.content,
  coverUrl: item.coverUrl,
  tags: item.tags,
  seoTitle: item.seoTitle,
  seoDescription: item.seoDescription,
  status: item.status,
  scheduledLocal: toDateTimeLocal(item.scheduledAt),
})

const { handleSubmit, values, setFieldValue, setFieldError, setErrors, resetForm, isSubmitting } = useForm({
  validationSchema: toTypedSchema(editorSchema),
  initialValues: blank(),
})

const stable = (value: unknown) => JSON.stringify(value, Object.keys(value as object).sort())
const saved = ref(stable(blank()))
const dirty = computed(() => stable(values) !== saved.value)

let loadedId = ''
function load(item: BlogPost) {
  const next = toValues(item)
  resetForm({ values: next })
  saved.value = stable(next)
  loadedId = item.id
}

watch(
  post,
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

watch(
  () => values.title,
  (next, previous) => {
    if (!values.slug || values.slug === slugifyClient(previous ?? '')) setFieldValue('slug', slugifyClient(next ?? ''))
  },
)

const saving = ref(false)

/** Saves the article. `nextStatus` also changes the status (publish, unpublish, schedule). */
const submit = (nextStatus: PostStatus | null) =>
  handleSubmit(
    async ({ scheduledLocal, ...fields }) => {
      let scheduledAt: string | null = null

      if (nextStatus === 'scheduled') {
        scheduledAt = fromDateTimeLocal(scheduledLocal)
        if (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now()) {
          setFieldError('scheduledLocal', 'Choose a future publication date.')
          return
        }
      }

      saving.value = true
      try {
        // scheduledAt is only sent when scheduling, so saving a scheduled post never re-validates its date
        const body = {
          ...fields,
          ...(nextStatus ? { status: nextStatus } : {}),
          ...(nextStatus === 'scheduled' ? { scheduledAt } : {}),
        }
        const result = isNew.value ? await api.posts.create(body) : await api.posts.update(id.value, body)

        load(result)
        await invalidate([CONSOLE_KEYS.posts, ...CONSOLE_SIDE_EFFECT_KEYS])
        toast.success('Content saved')

        if (isNew.value) await navigateTo(`/console/blog/${result.id}`, { replace: true })
      } catch (error) {
        if (!applyServerErrors(setErrors, error)) toast.error('Could not save article', apiErrorMessage(error))
      } finally {
        saving.value = false
      }
    },
    () => toast.error('Fix the highlighted fields'),
  )()

// Existing articles autosave 1.8 s after you stop typing (no version snapshot or activity entry)
const autosave = useAutosave(
  () => ({ ...values }),
  async (current) => {
    if (!dirty.value || !current.title?.trim()) return
    const { scheduledLocal: _ignored, status: _status, ...fields } = current
    const result = await api.posts.update(id.value, fields as never, { autosave: true })
    saved.value = stable(toValues(result))
    await invalidate([CONSOLE_KEYS.posts])
  },
  { delay: 1800, enabled: () => !isNew.value && !saving.value },
)

useUnsavedChanges(() => dirty.value)

const showPreview = ref(true)
const previewContent = refDebounced(computed(() => values.content ?? ''), 300)

const saveLabel = computed(() =>
  saving.value || autosave.status.value === 'saving'
    ? 'Saving…'
    : autosave.status.value === 'error'
      ? 'Save failed'
      : dirty.value
        ? 'Unsaved changes'
        : 'Saved',
)
const isPublished = computed(() => values.status === 'published')
</script>

<template>
  <div v-if="!isNew && loadStatus === 'pending' && !post" class="skeleton h-96" />

  <div v-else-if="!isNew && loadError" class="py-12 text-center">Content not found.</div>

  <div v-else>
    <ConsolePageHeader eyebrow="WRITING ROOM" :title="isNew ? 'New article' : values.title || 'Untitled'">
      <template #actions>
        <Button variant="ghost" size="icon" aria-label="Back to content" @click="navigateTo('/console/blog')">
          <Icon name="lucide:arrow-left" class="size-4" />
        </Button>

        <span aria-live="polite" class="mr-2 text-xs text-muted-foreground">{{ saveLabel }}</span>

        <ConsoleVersionHistory entity-type="post" :entity-id="isNew ? undefined : id" @restored="loadedId = ''" />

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
          <AppField name="title" label="Title" html-for="post-title" required v-slot="{ componentField }">
            <Input id="post-title" v-bind="componentField" />
          </AppField>

          <AppField name="slug" label="Slug" html-for="post-slug" hint="Lowercase letters, numbers and hyphens"
            v-slot="{ componentField }">
            <Input id="post-slug" v-bind="componentField" />
          </AppField>

          <AppField name="excerpt" label="Excerpt" html-for="post-excerpt" v-slot="{ componentField }">
            <Textarea id="post-excerpt" v-bind="componentField" rows="4" />
          </AppField>

          <AppField name="coverUrl" label="Cover image" v-slot="{ componentField }">
            <ConsoleImageField v-bind="componentField" />
          </AppField>
        </ConsoleSection>

        <ConsoleSection title="Article">
          <AppField name="content" label="Content (Markdown)" v-slot="{ componentField }">
            <ConsoleMarkdownEditor v-bind="componentField" />
          </AppField>
        </ConsoleSection>

        <ConsoleSection title="Publication">
          <AppField name="tags" label="Tags (comma separated)" v-slot="{ componentField }">
            <ConsoleTagsInput v-bind="componentField" />
          </AppField>

          <AppField name="scheduledLocal" label="Scheduled publication" html-for="post-scheduled"
            v-slot="{ componentField }">
            <Input id="post-scheduled" type="datetime-local" v-bind="componentField" />
          </AppField>

          <Button type="button" variant="glass" :disabled="saving" @click="submit('scheduled')">
            Schedule article
          </Button>

          <p class="text-xs text-muted-foreground">Status: {{ values.status }}</p>
        </ConsoleSection>

        <ConsoleSection title="Search appearance">
          <AppField name="seoTitle" label="SEO title" html-for="post-seo-title" v-slot="{ componentField }">
            <Input id="post-seo-title" v-bind="componentField" />
          </AppField>

          <AppField name="seoDescription" label="SEO description" html-for="post-seo-description"
            v-slot="{ componentField }">
            <Textarea id="post-seo-description" v-bind="componentField" rows="3" />
          </AppField>
        </ConsoleSection>
      </div>

      <aside v-if="showPreview" class="min-w-0 border-l border-border pl-0 xl:pl-8">
        <div class="sticky top-24">
          <p class="label-mono mb-4">PORTFOLIO PREVIEW</p>

          <img v-if="values.coverUrl" :src="values.coverUrl" :alt="values.title"
            class="mb-6 aspect-video w-full rounded-lg object-cover">

          <h2 class="break-words font-display text-3xl font-semibold">{{ values.title || 'Untitled' }}</h2>
          <p class="mb-6 mt-3 text-muted-foreground">{{ values.excerpt }}</p>

          <ConsoleMarkdown :content="previewContent" />
        </div>
      </aside>
    </form>
  </div>
</template>
