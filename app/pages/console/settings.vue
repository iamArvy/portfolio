<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Settings', 'Workstation settings in Arvy Console.')

const api = useConsoleApi()
const toast = useToast()
const invalidate = useConsoleInvalidate()
const { logout } = useAuth()
const { prefs, reset } = useConsoleDashboard()

// Focus-timer durations, in whole minutes
const minutes = z.coerce
  .number()
  .int('Use whole minutes')
  .min(1, 'Minimum is 1 minute')
  .max(180, 'Maximum is 180 minutes')

const schema = z.object({ focus: minutes, shortBreak: minutes, longBreak: minutes })

const { handleSubmit, resetForm, isSubmitting } = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: { focus: 25, shortBreak: 5, longBreak: 15 },
})

// Show the saved durations once the dashboard preferences have loaded
watch(
  () => prefs.value?.timer,
  (timer, previous) => {
    if (timer && !previous) resetForm({ values: { ...timer } })
  },
  { immediate: true },
)

const onSubmit = handleSubmit(
  async (timer) => {
    if (!prefs.value) return

    try {
      prefs.value = await api.dashboard.save({ ...prefs.value, timer })
      await invalidate([CONSOLE_KEYS.dashboard])
      toast.success('Preferences saved')
    } catch (error) {
      toast.error('Could not save preferences', apiErrorMessage(error))
    }
  },
  () => toast.error('Fix the highlighted fields'),
)

const restoring = ref(false)
async function restoreLayout() {
  restoring.value = true
  try {
    await reset()
    toast.success('Layout restored')
  } catch (error) {
    toast.error('Could not restore layout', apiErrorMessage(error))
  } finally {
    restoring.value = false
  }
}
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="WORKSTATION" title="Settings" />

    <div class="max-w-3xl space-y-8">
      <ConsoleSection title="Session">
        <div class="flex items-center gap-3">
          <Icon name="lucide:shield" class="size-5 text-gold" />

          <div>
            <p class="text-sm">Administrator session</p>
            <p class="mt-1 text-xs text-muted-foreground">Encrypted · expires after 12 hours</p>
          </div>

          <Button variant="glass" class="ml-auto" @click="logout()">
            <Icon name="lucide:log-out" class="size-4" /> Sign out
          </Button>
        </div>

        <p class="text-xs text-muted-foreground">
          The password is set with the NUXT_ADMIN_PASSWORD environment variable, not in this console.
        </p>
      </ConsoleSection>

      <ConsoleSection title="Focus preferences">
        <form class="space-y-4" novalidate @submit.prevent="onSubmit">
          <div class="grid gap-4 sm:grid-cols-3">
            <AppField name="focus" label="Focus (minutes)" html-for="timer-focus" required v-slot="{ componentField }">
              <Input id="timer-focus" type="number" v-bind="componentField" />
            </AppField>

            <AppField name="shortBreak" label="Short break (minutes)" html-for="timer-short" required
              v-slot="{ componentField }">
              <Input id="timer-short" type="number" v-bind="componentField" />
            </AppField>

            <AppField name="longBreak" label="Long break (minutes)" html-for="timer-long" required
              v-slot="{ componentField }">
              <Input id="timer-long" type="number" v-bind="componentField" />
            </AppField>
          </div>

          <Button type="submit" variant="gold" :disabled="isSubmitting || !prefs">
            <Icon name="lucide:save" class="size-4" /> Save preferences
          </Button>
        </form>
      </ConsoleSection>

      <ConsoleSection title="Workspace data">
        <p class="text-sm text-muted-foreground">
          Download a JSON copy of your projects, articles, technologies, settings, media records and ideas.
        </p>

        <div class="flex flex-wrap gap-2">
          <Button as-child variant="glass">
            <a :href="api.data.exportUrl" download>
              <Icon name="lucide:download" class="size-4" /> Export workspace
            </a>
          </Button>

          <Button variant="subtle" :disabled="restoring" @click="restoreLayout">
            <Icon name="lucide:monitor" class="size-4" /> Restore dashboard layout
          </Button>
        </div>
      </ConsoleSection>
    </div>
  </div>
</template>
