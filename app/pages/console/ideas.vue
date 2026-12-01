<script setup lang="ts">
import { IDEA_STATUSES } from '~~/shared/constants/console'
import type { IdeaUpdateBody } from '~~/shared/schemas'
import type { Idea, IdeaStatus } from '~~/shared/types/console'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Ideas', 'Capture and organise ideas in Arvy Console.')

const route = useRoute()
const api = useConsoleApi()

const { data: ideas } = useConsoleIdeas()

const search = ref('')
const statusFilter = ref('all')
const board = ref(false)

// ?new=true (quick create / command palette) opens the capture dialog
const formOpen = ref(queryFlag(route.query.new))
const editing = ref<Idea | null>(null)
const deleting = ref<string | null>(null)
const deleteOpen = ref(false)

const items = computed(() =>
  (ideas.value ?? [])
    .filter(
      (idea) =>
        `${idea.title} ${idea.description} ${idea.tags.join(' ')}`.toLowerCase().includes(search.value.toLowerCase()) &&
        (statusFilter.value === 'all' || idea.status === statusFilter.value),
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
)

function openForm(idea: Idea | null) {
  editing.value = idea
  formOpen.value = true
}

const update = useConsoleMutation((vars: { id: string; data: IdeaUpdateBody }) => api.ideas.update(vars.id, vars.data), {
  invalidate: [CONSOLE_KEYS.ideas],
  silent: true,
})

const remove = useConsoleMutation((id: string) => api.ideas.remove(id), {
  invalidate: [CONSOLE_KEYS.ideas],
  success: 'Idea removed',
})

const convert = useConsoleMutation(
  async (vars: { id: string; kind: 'project' | 'post' }) => {
    if (vars.kind === 'project') {
      const project = await api.ideas.convertToProject(vars.id)
      await navigateTo(`/console/projects/${project.id}`)
    } else {
      const post = await api.ideas.convertToPost(vars.id)
      await navigateTo(`/console/blog/${post.id}`)
    }
  },
  { invalidate: [CONSOLE_KEYS.ideas, CONSOLE_KEYS.projects, CONSOLE_KEYS.posts], success: 'Draft created' },
)

const onStatus = (idea: Idea, status: IdeaStatus) => update.mutate({ id: idea.id, data: { status } })
const onPin = (idea: Idea) => update.mutate({ id: idea.id, data: { pinned: !idea.pinned } })
const onConvert = (idea: Idea, kind: 'project' | 'post') => convert.mutate({ id: idea.id, kind })
const onDelete = (idea: Idea) => {
  deleting.value = idea.id
  deleteOpen.value = true
}
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="WORKSPACE" title="Idea vault">
      <template #actions>
        <Button variant="gold" @click="openForm(null)">
          <Icon name="lucide:plus" class="size-4" /> Capture idea
        </Button>
      </template>
    </ConsolePageHeader>

    <div class="mb-6 flex flex-wrap items-end gap-3">
      <Input v-model="search" class="min-w-48 flex-1" aria-label="Search ideas" placeholder="Search ideas and tags…" />

      <div class="w-44">
        <ConsoleSelect v-model="statusFilter" label="Status" :options="['all', ...IDEA_STATUSES]" />
      </div>

      <Button variant="subtle" size="icon" :aria-label="board ? 'Show grid' : 'Show board'" @click="board = !board">
        <Icon :name="board ? 'lucide:layout-grid' : 'lucide:columns-3'" class="size-4" />
      </Button>
    </div>

    <div v-if="board" class="flex gap-4 overflow-x-auto pb-4">
      <section v-for="status in IDEA_STATUSES" :key="status" class="w-72 shrink-0">
        <h2 class="label-mono mb-3">
          {{ status.replaceAll('_', ' ') }} · {{ items.filter((idea) => idea.status === status).length }}
        </h2>

        <div class="space-y-3">
          <ConsoleIdeaCard v-for="idea in items.filter((item) => item.status === status)" :key="idea.id" :idea="idea"
            @pin="onPin" @status="onStatus" @convert="onConvert" @edit="openForm" @delete="onDelete" />
        </div>
      </section>
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <ConsoleIdeaCard v-for="idea in items" :key="idea.id" :idea="idea" @pin="onPin" @status="onStatus"
        @convert="onConvert" @edit="openForm" @delete="onDelete" />
    </div>

    <div v-if="!items.length" class="py-20 text-center">
      <p class="mb-4 text-muted-foreground">A fresh page for your next idea.</p>

      <Button variant="glass" @click="openForm(null)">
        <Icon name="lucide:plus" class="size-4" /> Capture idea
      </Button>
    </div>

    <ConsoleIdeaFormDialog v-model:open="formOpen" :idea="editing" />

    <ConsoleConfirmDialog v-model:open="deleteOpen" title="Delete idea?" @confirm="deleting && remove.mutate(deleting)" />
  </div>
</template>
