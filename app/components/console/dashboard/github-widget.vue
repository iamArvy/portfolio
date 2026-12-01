<script setup lang="ts">
const username = useAppConfig().githubUsername

const { data, status, error, refresh } = useConsoleGithubEvents()
const loading = computed(() => status.value === 'pending' && !data.value)

const pushes = computed(() =>
  (data.value ?? []).filter((event) => event.type === 'PushEvent' || event.type === 'CreateEvent').slice(0, 5),
)

const message = (event: NonNullable<typeof data.value>[number]) => {
  const last = event.payload.commits?.[event.payload.commits.length - 1]?.message.split('\n')[0]

  return event.type === 'PushEvent'
    ? (last ?? `Pushed ${event.payload.size ?? ''} commits`)
    : `Created ${event.payload.ref_type ?? 'ref'} ${event.payload.ref ?? ''}`
}
</script>

<template>
  <div v-if="loading" class="space-y-2">
    <div v-for="i in 4" :key="i" class="skeleton h-8" />
  </div>

  <div v-else-if="error" class="space-y-2">
    <p class="text-sm text-muted-foreground">{{ error.message }}</p>
    <Button size="sm" variant="subtle" @click="refresh()">Retry</Button>
  </div>

  <p v-else-if="!pushes.length" class="text-sm text-muted-foreground">No recent public activity on GitHub.</p>

  <div v-else class="flex h-full flex-col">
    <ul class="space-y-2">
      <li v-for="event in pushes" :key="event.id" class="text-xs">
        <p class="flex items-center gap-1.5">
          <Icon name="lucide:git-commit-horizontal" class="size-3.5 text-gold" />
          <span class="truncate font-mono text-foreground">{{ event.repo.name.replace(`${username}/`, '') }}</span>
          <span class="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">{{ formatRelative(event.created_at) }}</span>
        </p>
        <p class="ml-5 truncate text-muted-foreground">{{ message(event) }}</p>
      </li>
    </ul>

    <NuxtLink to="/console/github" class="mt-auto pt-3 font-mono text-[11px] text-muted-foreground hover:text-gold">
      open github →
    </NuxtLink>
  </div>
</template>
