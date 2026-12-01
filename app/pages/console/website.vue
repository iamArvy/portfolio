<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { SETTINGS_SECTIONS } from '~~/shared/constants/console'
import { settingsSectionSchemas } from '~~/shared/schemas'
import type { SettingsSection, SiteSettings } from '~~/shared/types/console'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Site settings', 'Edit what your public website shows.')

const route = useRoute()
const router = useRouter()
const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()

const { data: settings } = useConsoleSettings()

const TABS = SETTINGS_SECTIONS.map((section) => ({ id: section, label: section === 'seo' ? 'SEO' : section }))

// ?tab=homepage selects a section (kept in the URL so it can be linked to)
const tab = computed({
  get: () => parseSettingsTab(route.query.tab),
  set: (next: SettingsSection) => {
    router.replace({ query: { ...route.query, tab: next } })
  },
})

// All six sections live in one form; fields stay mounted (v-show) so no values are lost between tabs
const { handleSubmit, values, resetForm, setErrors, isSubmitting } = useForm({
  validationSchema: toTypedSchema(z.object(settingsSectionSchemas)),
  keepValuesOnUnmount: true,
})

const stable = (value: unknown) => JSON.stringify(value)
const saved = ref<Record<string, string>>({})
const ready = ref(false)
let forceReload = false

function load(data: SiteSettings) {
  resetForm({ values: JSON.parse(JSON.stringify(data)) })
  saved.value = Object.fromEntries(SETTINGS_SECTIONS.map((section) => [section, stable(data[section])]))
  ready.value = true
  forceReload = false
}

const changedSections = computed(() =>
  SETTINGS_SECTIONS.filter((section) => ready.value && stable(values[section]) !== saved.value[section]),
)
const dirty = computed(() => changedSections.value.length > 0)

// Adopt server data on first load, after a version restore, or when there are no local edits
watch(
  settings,
  (data) => {
    if (data && (!ready.value || forceReload || !dirty.value)) load(data)
  },
  { immediate: true },
)

useUnsavedChanges(() => dirty.value)

/** Saves only the sections that changed (each save is its own version and activity entry). */
const onSubmit = handleSubmit(
  async (formValues) => {
    const changed = SETTINGS_SECTIONS.filter((section) => stable(formValues[section]) !== saved.value[section])
    if (!changed.length) return

    let latest: SiteSettings | null = null

    for (const section of changed) {
      try {
        latest = await api.settings.update(section, formValues[section] as never)
      } catch (error) {
        const issues = apiErrorIssues(error)
        if (issues.length) {
          // The API reports paths relative to the section; prefix them to match this form
          setErrors(Object.fromEntries(issues.map((issue) => [`${section}.${toFormPath(issue.path)}`, issue.message])))
          tab.value = section
          toast.error('Could not save', `Check the ${section} tab.`)
        } else {
          toast.error('Could not save website settings', apiErrorMessage(error))
        }
        return
      }
    }

    if (latest) load(latest)
    await invalidate([CONSOLE_KEYS.settings, ...CONSOLE_SIDE_EFFECT_KEYS])
    toast.success('Website settings saved')
  },
  ({ errors }) => {
    // Jump to the first tab that has a problem
    const sections = [...new Set(Object.keys(errors).map((path) => path.split(/[.[]/)[0] as SettingsSection))]
    if (sections[0]) tab.value = sections[0]
    toast.error('Fix the highlighted fields', `Check: ${sections.join(', ')}`)
  },
)

const preview = computed(() => ({
  heading:
    tab.value === 'homepage' ? values.homepage?.heroHeading
      : tab.value === 'availability' ? values.availability?.headline
        : tab.value === 'contact' ? values.contact?.heading
          : values.profile?.title,
  text:
    tab.value === 'homepage' ? values.homepage?.heroDescription
      : tab.value === 'availability' ? values.availability?.message
        : tab.value === 'contact' ? values.contact?.description
          : values.profile?.intro,
}))
</script>

<template>
  <div v-if="!ready" class="skeleton h-96" />

  <div v-else>
    <ConsolePageHeader eyebrow="PUBLIC PORTFOLIO" title="Site settings">
      <template #actions>
        <span class="text-xs text-muted-foreground">{{ dirty ? 'Unsaved changes' : 'Saved' }}</span>

        <ConsoleVersionHistory entity-type="settings" :entity-id="tab" :invalidate="[CONSOLE_KEYS.settings]"
          @restored="forceReload = true" />

        <Button as-child variant="glass">
          <NuxtLink to="/" target="_blank" rel="noreferrer">
            <Icon name="lucide:external-link" class="size-4" /> Open website
          </NuxtLink>
        </Button>

        <Button variant="gold" :disabled="isSubmitting" @click="onSubmit">
          <Icon name="lucide:save" class="size-4" /> Save changes
        </Button>
      </template>
    </ConsolePageHeader>

    <nav class="mb-8 flex flex-wrap gap-1 border-b border-border pb-4" aria-label="Settings sections">
      <Button v-for="item in TABS" :key="item.id" type="button" :variant="tab === item.id ? 'gold' : 'ghost'"
        class="capitalize" @click="tab = item.id">
        {{ item.label }}
      </Button>
    </nav>

    <div class="grid gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <form novalidate class="min-w-0" @submit.prevent="onSubmit">
        <ConsoleWebsiteProfileTab v-show="tab === 'profile'" />
        <ConsoleWebsiteHomepageTab v-show="tab === 'homepage'" />
        <ConsoleWebsiteContactTab v-show="tab === 'contact'" />
        <ConsoleWebsiteAvailabilityTab v-show="tab === 'availability'" />
        <ConsoleWebsiteSeoTab v-show="tab === 'seo'" />
        <ConsoleWebsiteFooterTab v-show="tab === 'footer'" />
      </form>

      <aside class="min-w-0 border-l border-border pl-6">
        <p class="label-mono mb-5">WEBSITE PREVIEW</p>

        <img v-if="values.profile?.photoUrl" :src="values.profile.photoUrl" :alt="values.profile.fullName"
          class="mb-5 size-24 rounded-full object-cover">

        <p class="mb-2 text-sm text-gold">{{ values.profile?.fullName }}</p>
        <h2 class="font-display text-2xl font-semibold">{{ preview.heading }}</h2>
        <p class="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{{ preview.text }}</p>
        <p class="mt-6 text-xs text-success">{{ values.availability?.status }}</p>
      </aside>
    </div>
  </div>
</template>
