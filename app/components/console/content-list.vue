<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import { cn } from '~/lib/utils'
import type { BlogPost, Paginated, Project } from '~~/shared/types/console'

/**
 * Projects / blog list: search, filters, sorting, grid or list view, reorder, duplicate, delete.
 * `kind` is fixed for the lifetime of the component, so give each page its own instance.
 */
const props = defineProps<{ kind: 'project' | 'post' }>()

const isProject = props.kind === 'project'
const base = isProject ? '/console/projects' : '/console/blog'
const PAGE_SIZE = 12

const api = useConsoleApi()

const search = ref('')
const debouncedSearch = refDebounced(search, 300)
const status = ref('all')
const page = ref(1)
const sort = ref(isProject ? 'order' : 'updatedAt')
const featured = ref(false)
const grid = ref(true)
const deleting = ref<string | null>(null)
const deleteOpen = ref(false)

// `deleting` is deliberately not cleared when the dialog closes: the dialog closes itself
// on confirm, and the confirm handler still needs the id.
function askDelete(id: string) {
  deleting.value = id
  deleteOpen.value = true
}

const params = computed(() => ({
  search: debouncedSearch.value || undefined,
  status: status.value,
  page: page.value,
  pageSize: PAGE_SIZE,
  sort: sort.value,
  ...(isProject && featured.value ? { featured: true } : {}),
}))

const query = isProject ? useConsoleProjects(params as never) : useConsolePosts(params as never)
const data = computed(() => query.data.value as Paginated<Project | BlogPost> | null | undefined)
const loading = computed(() => query.status.value === 'pending' && !data.value)

const { data: technologies } = useConsoleTechnologies()
const { data: types } = useConsoleProjectTypes()
const techById = computed(() => new Map((technologies.value ?? []).map((tech) => [tech.id, tech])))
const typeName = (id: string | null) => types.value?.find((type) => type.id === id)?.name

const asProject = (item: Project | BlogPost) => ('technologyIds' in item ? item : null)
const asPost = (item: Project | BlogPost) => ('tags' in item ? item : null)

const statusOptions = isProject ? ['all', 'published', 'draft', 'archived'] : ['all', 'published', 'draft', 'scheduled']
const sortOptions = isProject ? ['order', 'updatedAt', 'title'] : ['updatedAt', 'title', 'publishedAt']

const invalidate = [isProject ? CONSOLE_KEYS.projects : CONSOLE_KEYS.posts]

const remove = useConsoleMutation(
  (id: string) => (isProject ? api.projects.remove(id) : api.posts.remove(id)),
  { invalidate, success: 'Deleted' },
)

const duplicate = useConsoleMutation(
  (id: string) => (isProject ? api.projects.duplicate(id) : api.posts.duplicate(id)),
  { invalidate, success: 'Duplicated', onSuccess: (copy) => navigateTo(`${base}/${copy.id}`) },
)

/** Swaps a project with its neighbour in the full ordering (the API persists the new order). */
const move = useConsoleMutation(
  async (vars: { id: string; direction: -1 | 1 }) => {
    const all = await api.projects.list({ pageSize: 1000, sort: 'order' })
    const ids = all.items.map((project) => project.id)
    const index = ids.indexOf(vars.id)
    const target = index + vars.direction
    const a = ids[index]
    const b = ids[target]

    if (a && b) {
      ids[index] = b
      ids[target] = a
      await api.projects.reorder(ids)
    }
  },
  { invalidate, silent: true },
)

function resetFilters() {
  search.value = ''
  status.value = 'all'
  featured.value = false
  page.value = 1
}

watch([debouncedSearch, status, featured], () => {
  page.value = 1
})

const chipClass = (itemStatus: string) =>
  itemStatus === 'published'
    ? 'bg-success/10 text-success'
    : itemStatus === 'scheduled'
      ? 'bg-info/10 text-info'
      : 'bg-glass text-muted-foreground'
</script>

<template>
  <div class="space-y-6">
    <ConsolePageHeader eyebrow="CONTENT WORKSPACE" :title="isProject ? 'Projects' : 'Blog'">
      <template #actions>
        <Button variant="gold" @click="navigateTo(`${base}/new`)">
          <Icon name="lucide:plus" class="size-4" />
          {{ isProject ? 'New project' : 'Write article' }}
        </Button>
      </template>
    </ConsolePageHeader>

    <!-- Filters -->
    <div class="flex flex-wrap items-end gap-3 border-y border-border py-4">
      <div class="relative min-w-48 flex-1">
        <Icon name="lucide:search" class="absolute left-3 top-3 size-4 text-muted-foreground" />
        <Input v-model="search" aria-label="Search content" class="pl-9"
          :placeholder="isProject ? 'Search projects…' : 'Search articles…'" />
      </div>

      <div class="w-36">
        <ConsoleSelect v-model="status" label="Status" :options="statusOptions" />
      </div>

      <div class="w-36">
        <ConsoleSelect v-model="sort" label="Sort" :options="sortOptions" />
      </div>

      <Button v-if="isProject" :variant="featured ? 'gold' : 'subtle'" @click="featured = !featured">
        <Icon name="lucide:star" class="size-4" /> Featured
      </Button>

      <Button variant="subtle" size="icon" :aria-label="grid ? 'Show list' : 'Show grid'" @click="grid = !grid">
        <Icon :name="grid ? 'lucide:list' : 'lucide:layout-grid'" class="size-4" />
      </Button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid gap-4 md:grid-cols-3">
      <div v-for="i in 3" :key="i" class="skeleton h-64" />
    </div>

    <!-- Items -->
    <div v-else :class="grid ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-3'">
      <article v-for="(item, index) in data?.items" :key="item.id" v-motion v-bind="fadeUp(Math.min(index, 8) * 40)"
        :class="cn('panel panel-hover overflow-hidden', !grid && 'flex flex-wrap items-center')">
        <NuxtLink :to="`${base}/${item.id}`" :class="grid ? 'block' : 'w-28 shrink-0'">
          <img v-if="item.coverUrl" :src="item.coverUrl" :alt="item.title"
            :class="grid ? 'aspect-video w-full object-cover' : 'h-24 w-28 object-cover'">

          <div v-else :class="cn('flex items-center justify-center bg-glass', grid ? 'aspect-video' : 'h-24')">
            <Icon :name="isProject ? 'lucide:folder-kanban' : 'lucide:book-open-text'"
              :class="cn('size-10', isProject ? 'text-gold/40' : 'text-info/40')" />
          </div>
        </NuxtLink>

        <div class="min-w-0 flex-1 p-4">
          <div class="mb-2 flex items-center gap-2">
            <span :class="cn('rounded px-2 py-1 font-mono text-[10px] uppercase', chipClass(item.status))">
              {{ item.status }}
            </span>

            <Icon v-if="asProject(item)?.featured" name="lucide:star" class="size-3.5 text-gold" />

            <span class="ml-auto truncate text-xs text-muted-foreground">
              {{ asProject(item) ? typeName(asProject(item)!.typeId) : `${asPost(item)?.readingTime ?? 1} min read` }}
            </span>
          </div>

          <NuxtLink :to="`${base}/${item.id}`" class="font-display text-lg font-medium hover:text-gold">
            {{ item.title }}
          </NuxtLink>

          <p class="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {{ asProject(item)?.description ?? asPost(item)?.excerpt }}
          </p>

          <div class="mt-4 flex gap-2">
            <template v-if="asProject(item)">
              <template v-for="techId in asProject(item)!.technologyIds.slice(0, 6)" :key="techId">
                <ConsoleTechIcon v-if="techById.get(techId)" :name="techById.get(techId)!.name"
                  :icon="techById.get(techId)!.icon" />
              </template>
            </template>

            <span v-for="tag in asPost(item)?.tags.slice(0, 3)" :key="tag" class="text-xs text-info">#{{ tag }}</span>
          </div>

          <div class="mt-4 flex items-center gap-1 border-t border-border pt-3">
            <span class="mr-auto font-mono text-[10px] text-muted-foreground">{{ formatDate(item.updatedAt) }}</span>

            <template v-if="isProject">
              <Button size="icon-sm" variant="ghost" :aria-label="`Move ${item.title} up`"
                @click="move.mutate({ id: item.id, direction: -1 })">
                <Icon name="lucide:arrow-up" class="size-4" />
              </Button>
              <Button size="icon-sm" variant="ghost" :aria-label="`Move ${item.title} down`"
                @click="move.mutate({ id: item.id, direction: 1 })">
                <Icon name="lucide:arrow-down" class="size-4" />
              </Button>
            </template>

            <Button size="icon-sm" variant="ghost" :aria-label="`Duplicate ${item.title}`"
              @click="duplicate.mutate(item.id)">
              <Icon name="lucide:copy" class="size-4" />
            </Button>
            <Button size="icon-sm" variant="ghost" :aria-label="`Delete ${item.title}`" @click="askDelete(item.id)">
              <Icon name="lucide:trash-2" class="size-4" />
            </Button>
          </div>
        </div>
      </article>
    </div>

    <!-- Empty -->
    <div v-if="data?.items.length === 0" class="py-16 text-center">
      <p class="text-muted-foreground">No {{ isProject ? 'projects' : 'articles' }} found.</p>
      <Button class="mt-4" variant="subtle" @click="resetFilters">Clear filters</Button>
    </div>

    <!-- Pagination -->
    <footer class="flex items-center justify-between border-t border-border pt-4">
      <span class="text-xs text-muted-foreground">{{ data?.total ?? 0 }} items · page {{ page }}</span>

      <div class="flex gap-2">
        <Button variant="subtle" :disabled="page === 1" @click="page--">Previous</Button>
        <Button variant="subtle" :disabled="page * PAGE_SIZE >= (data?.total ?? 0)" @click="page++">Next</Button>
      </div>
    </footer>

    <ConsoleConfirmDialog v-model:open="deleteOpen" title="Delete this item?"
      description="This permanently removes the item and its version history." @confirm="deleting && remove.mutate(deleting)" />
  </div>
</template>
