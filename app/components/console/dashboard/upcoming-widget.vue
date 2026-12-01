<script setup lang="ts">
const { data, status } = useConsolePosts({ status: 'all', pageSize: 100 })
const loading = computed(() => status.value === 'pending' && !data.value)

const scheduled = computed(() =>
  (data.value?.items ?? [])
    .filter((post) => post.status === 'scheduled' && post.scheduledAt)
    .sort((a, b) => (a.scheduledAt ?? '').localeCompare(b.scheduledAt ?? '')),
)
const drafts = computed(() =>
  (data.value?.items ?? [])
    .filter((post) => post.status === 'draft')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4),
)
</script>

<template>
  <div v-if="loading" class="space-y-2">
    <div v-for="i in 3" :key="i" class="skeleton h-9" />
  </div>

  <div v-else class="grid gap-4 sm:grid-cols-2">
    <div>
      <p class="mb-2 flex items-center gap-1.5 text-xs font-medium">
        <Icon name="lucide:calendar-clock" class="size-3.5 text-info" /> Scheduled
      </p>

      <p v-if="!scheduled.length" class="text-xs text-muted-foreground">
        Nothing scheduled.
        <NuxtLink to="/console/calendar" class="text-gold hover:underline">Open calendar</NuxtLink>
      </p>

      <ul v-else class="space-y-1">
        <li v-for="post in scheduled" :key="post.id">
          <button type="button" class="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-glass"
            @click="navigateTo(`/console/blog/${post.id}`)">
            <span class="shrink-0 rounded bg-info/10 px-1.5 py-0.5 font-mono text-[10px] text-info">
              {{ formatDate(post.scheduledAt ?? post.updatedAt, { month: 'short', day: 'numeric' }) }}
            </span>
            <span class="truncate">{{ post.title }}</span>
          </button>
        </li>
      </ul>
    </div>

    <div>
      <p class="mb-2 flex items-center gap-1.5 text-xs font-medium">
        <Icon name="lucide:pen-line" class="size-3.5 text-gold" /> Drafts in progress
      </p>

      <p v-if="!drafts.length" class="text-xs text-muted-foreground">
        No drafts.
        <NuxtLink to="/console/blog/new" class="text-gold hover:underline">Start writing</NuxtLink>
      </p>

      <ul v-else class="space-y-1">
        <li v-for="post in drafts" :key="post.id">
          <button type="button" class="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-glass"
            @click="navigateTo(`/console/blog/${post.id}`)">
            <span class="truncate">{{ post.title }}</span>
            <span class="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">{{ post.readingTime }}m</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
