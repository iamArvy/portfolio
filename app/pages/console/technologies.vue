<script setup lang="ts">
import { Switch } from '~/components/ui/switch'
import { TECH_CATEGORIES } from '~~/shared/constants/console'
import type { TechnologyUpdateInput } from '~~/shared/schemas'
import type { Technology } from '~~/shared/types/console'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Technologies', 'Manage your tech stack in Arvy Console.')

const route = useRoute()
const api = useConsoleApi()
const toast = useToast()

const { data: technologies } = useConsoleTechnologies()
const { data: projects } = useConsoleProjects({ pageSize: 1000 })

const search = ref('')
const category = ref('all')

// ?new=true (quick create / command palette) opens the add dialog
const formOpen = ref(queryFlag(route.query.new))
const editing = ref<Technology | null>(null)

const deleting = ref<Technology | null>(null)
const deleteOpen = ref(false)
const detachOpen = ref(false)

// Technologies without a category (e.g. tags imported from project content) get their own group
const GROUPS = [...TECH_CATEGORIES, 'Other'] as const
const categoryOptions = ['all', ...GROUPS]

const filtered = computed(() =>
  (technologies.value ?? []).filter(
    (tech) =>
      tech.name.toLowerCase().includes(search.value.toLowerCase()) &&
      (category.value === 'all' || (tech.category ?? 'Other') === category.value),
  ),
)

const groups = computed(() =>
  GROUPS.map((name) => ({ name, items: filtered.value.filter((tech) => (tech.category ?? 'Other') === name) })).filter(
    (group) => (category.value === 'all' ? group.name !== 'Other' || group.items.length > 0 : group.name === category.value),
  ),
)

const projectsUsing = (tech: Technology) =>
  projects.value?.items.filter((project) => project.technologyIds.includes(tech.id)) ?? []

function openForm(tech: Technology | null) {
  editing.value = tech
  formOpen.value = true
}

const change = useConsoleMutation(
  (vars: { id: string; data: TechnologyUpdateInput }) => api.technologies.update(vars.id, vars.data),
  { invalidate: [CONSOLE_KEYS.technologies], silent: true },
)

const reorder = useConsoleMutation(
  async (vars: { id: string; direction: -1 | 1 }) => {
    const list = [...(technologies.value ?? [])].sort((a, b) => a.order - b.order)
    const index = list.findIndex((tech) => tech.id === vars.id)
    const a = list[index]
    const b = list[index + vars.direction]

    if (a && b) {
      list[index] = b
      list[index + vars.direction] = a
      await api.technologies.reorder(list.map((tech) => tech.id))
    }
  },
  { invalidate: [CONSOLE_KEYS.technologies], silent: true },
)

const remove = useConsoleMutation(
  (vars: { id: string; detach: boolean }) => api.technologies.remove(vars.id, { detach: vars.detach }),
  { invalidate: [CONSOLE_KEYS.technologies, CONSOLE_KEYS.projects], silent: true },
)

function askDelete(tech: Technology) {
  deleting.value = tech
  deleteOpen.value = true
}

/** First try a plain delete; if projects still use it (409), offer to detach and delete. */
async function confirmDelete(detach: boolean) {
  const tech = deleting.value
  if (!tech) return

  try {
    await remove.mutateAsync({ id: tech.id, detach })
    toast.success('Technology removed')
    deleting.value = null
  } catch (error) {
    if (apiErrorStatus(error) === 409 && !detach) detachOpen.value = true
    else toast.error('Could not remove technology', apiErrorMessage(error))
  }
}
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="TOOLKIT" title="Tech stack">
      <template #actions>
        <Button variant="gold" @click="openForm(null)">
          <Icon name="lucide:plus" class="size-4" /> Add technology
        </Button>
      </template>
    </ConsolePageHeader>

    <div class="mb-6 flex flex-wrap items-end gap-3 border-y border-border py-4">
      <Input v-model="search" class="min-w-48 flex-1" aria-label="Search technologies" placeholder="Search toolkit…" />

      <div class="w-48">
        <ConsoleSelect v-model="category" label="Category" :options="categoryOptions" />
      </div>
    </div>

    <section v-for="group in groups" :key="group.name" class="mb-8">
      <div class="mb-4 flex items-center gap-3">
        <h2 class="font-display text-lg">{{ group.name }}</h2>
        <span class="font-mono text-xs text-muted-foreground">{{ group.items.length }}</span>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <article v-for="(tech, index) in group.items" :key="tech.id" v-motion v-bind="fadeUp(Math.min(index, 8) * 30)"
          class="panel p-4">
          <div class="flex items-center gap-3">
            <ConsoleTechIcon :name="tech.name" :icon="tech.icon" class="size-8" />
            <h3 class="min-w-0 flex-1 font-medium">{{ tech.name }}</h3>

            <Switch :aria-label="`Show ${tech.name}`" :model-value="tech.visible"
              @update:model-value="(visible: boolean) => change.mutate({ id: tech.id, data: { visible } })" />
          </div>

          <p class="mb-3 mt-3 line-clamp-2 min-h-10 text-sm text-muted-foreground">{{ tech.description }}</p>

          <div class="flex flex-wrap gap-1">
            <NuxtLink v-for="project in projectsUsing(tech).slice(0, 3)" :key="project.id"
              :to="`/console/projects/${project.id}`" class="rounded bg-glass px-2 py-1 text-[10px] text-info">
              {{ project.title }}
            </NuxtLink>

            <span v-if="projectsUsing(tech).length === 0" class="text-xs text-muted-foreground">
              No project relations
            </span>
          </div>

          <div class="mt-4 flex items-center gap-1 border-t border-border pt-3">
            <Button variant="ghost" size="icon-sm" :aria-label="`Feature ${tech.name}`"
              @click="change.mutate({ id: tech.id, data: { featured: !tech.featured } })">
              <Icon name="lucide:star" :class="['size-4', tech.featured && 'text-gold']" />
            </Button>
            <Button variant="ghost" size="icon-sm" :aria-label="`Move ${tech.name} up`"
              @click="reorder.mutate({ id: tech.id, direction: -1 })">
              <Icon name="lucide:arrow-up" class="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" :aria-label="`Move ${tech.name} down`"
              @click="reorder.mutate({ id: tech.id, direction: 1 })">
              <Icon name="lucide:arrow-down" class="size-4" />
            </Button>

            <Button variant="ghost" size="icon-sm" class="ml-auto" :aria-label="`Edit ${tech.name}`"
              @click="openForm(tech)">
              <Icon name="lucide:pencil" class="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" :aria-label="`Delete ${tech.name}`" @click="askDelete(tech)">
              <Icon name="lucide:trash-2" class="size-4" />
            </Button>
          </div>
        </article>
      </div>
    </section>

    <p v-if="filtered.length === 0" class="py-10 text-center text-muted-foreground">No technologies found.</p>

    <ConsoleTechnologyFormDialog v-model:open="formOpen" :technology="editing" />

    <ConsoleConfirmDialog v-model:open="deleteOpen" title="Remove technology?"
      description="This removes the technology from your toolkit." @confirm="confirmDelete(false)" />

    <ConsoleConfirmDialog v-model:open="detachOpen" title="Used by projects"
      :description="`${deleting?.name ?? 'This technology'} is still attached to projects. Remove it from them and delete it?`"
      confirm-label="Detach and delete" @confirm="confirmDelete(true)" />
  </div>
</template>
