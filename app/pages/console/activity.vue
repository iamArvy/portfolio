<script setup lang="ts">
definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Activity', 'Everything that happened in Arvy Console.')

const search = ref('')
const entity = ref('all')
const since = ref('')

const params = computed(() => ({
  limit: 1000,
  ...(since.value ? { since: new Date(since.value).toISOString() } : {}),
}))
const { data } = useConsoleActivity(params)

const rows = computed(() =>
  (data.value ?? []).filter(
    (event) =>
      event.description.toLowerCase().includes(search.value.toLowerCase()) &&
      (entity.value === 'all' || event.entityType === entity.value),
  ),
)
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="WORKSPACE HISTORY" title="Activity" />

    <section class="mb-8 border-y border-border py-5">
      <ConsoleDashboardHeatmapWidget />
    </section>

    <div class="mb-6 flex flex-wrap items-end gap-3">
      <Input v-model="search" class="min-w-48 flex-1" aria-label="Search activity" placeholder="Search activity…" />

      <div class="w-40">
        <ConsoleSelect v-model="entity" label="Entity"
          :options="['all', 'project', 'post', 'technology', 'settings', 'media', 'idea']" />
      </div>

      <label class="text-xs text-muted-foreground">
        Since
        <Input v-model="since" type="date" />
      </label>
    </div>

    <ol>
      <li v-for="event in rows" :key="event.id" class="flex items-center gap-4 border-b border-border py-4">
        <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-glass text-gold">
          <Icon name="lucide:history" class="size-4" />
        </span>

        <div class="min-w-0 flex-1">
          <p class="text-sm">{{ event.description }}</p>
          <p class="mt-1 font-mono text-[10px] text-muted-foreground">{{ event.type }}</p>
        </div>

        <!-- Time zone dependent, so it is rendered in the browser only -->
        <ClientOnly>
          <time class="text-right font-mono text-[10px] text-muted-foreground">{{ formatDateTime(event.createdAt) }}</time>
        </ClientOnly>
      </li>
    </ol>

    <p v-if="!rows.length" class="py-16 text-center text-muted-foreground">No matching activity yet.</p>
  </div>
</template>
