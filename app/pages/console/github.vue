<script setup lang="ts">
definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('GitHub', 'Repositories and GitHub activity in Arvy Console.')

const username = useAppConfig().githubUsername
const { data: projects } = useConsoleProjects({ pageSize: 1000 })

const search = ref('')

const rows = computed(() =>
  (projects.value?.items ?? []).filter(
    (project) => project.githubUrl && project.title.toLowerCase().includes(search.value.toLowerCase()),
  ),
)
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="DEVELOPER WORKSPACE" title="GitHub">
      <template #actions>
        <Button as-child variant="gold">
          <a :href="`https://github.com/${username}`" target="_blank" rel="noreferrer">
            <Icon name="lucide:github" class="size-4" /> Open profile
          </a>
        </Button>
      </template>
    </ConsolePageHeader>

    <section class="mb-8 grid gap-6 border-y border-border py-6 lg:grid-cols-[1fr_1fr]">
      <div class="flex items-center gap-4">
        <Icon name="lucide:github" class="size-10 text-gold" />

        <div>
          <h2 class="font-display text-xl">{{ username }}</h2>
          <p class="mt-2 text-sm text-muted-foreground">Repository links below come from your project content.</p>
        </div>
      </div>

      <div class="panel p-4">
        <ConsoleDashboardGithubWidget />
      </div>
    </section>

    <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
      <h2 class="font-display text-lg">Project repositories</h2>

      <Input v-model="search" class="w-full sm:w-64" aria-label="Search repositories"
        placeholder="Search repositories…" />
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="project in rows" :key="project.id" class="panel p-5">
        <Icon name="lucide:github" class="mb-4 size-5 text-muted-foreground" />
        <h3 class="font-display text-lg">{{ project.title }}</h3>
        <p class="my-3 line-clamp-2 text-sm text-muted-foreground">{{ project.description }}</p>

        <Button as-child variant="subtle" size="sm">
          <a :href="project.githubUrl ?? `https://github.com/${username}`" target="_blank" rel="noreferrer">
            <Icon name="lucide:external-link" class="size-4" /> Repository
          </a>
        </Button>
      </article>
    </div>

    <p v-if="!rows.length" class="py-16 text-center text-muted-foreground">No project repositories found.</p>
  </div>
</template>
