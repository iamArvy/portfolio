<script setup lang="ts">
import { cn } from '~/lib/utils'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Content calendar', 'Plan and review publishing in Arvy Console.')

const month = ref(new Date())
const selected = ref(new Date())

const { data: posts } = useConsolePosts({ pageSize: 1000 })
const { data: projects } = useConsoleProjects({ pageSize: 1000 })

interface CalendarEvent {
  id: string
  title: string
  date: Date
  kind: 'post' | 'project'
  status: string
}

const events = computed<CalendarEvent[]>(() => [
  ...(posts.value?.items ?? [])
    .filter((post) => post.scheduledAt || post.publishedAt)
    .map((post) => ({
      id: post.id,
      title: post.title,
      date: new Date(post.scheduledAt ?? post.publishedAt ?? post.createdAt),
      kind: 'post' as const,
      status: post.status,
    })),
  ...(projects.value?.items ?? [])
    .filter((project) => project.publishedAt)
    .map((project) => ({
      id: project.id,
      title: project.title,
      date: new Date(project.publishedAt ?? project.createdAt),
      kind: 'project' as const,
      status: project.status,
    })),
])

const days = computed(() => monthGrid(month.value))
const eventsOn = (day: Date) => events.value.filter((event) => isSameDay(event.date, day))
const selectedEvents = computed(() => eventsOn(selected.value))

const monthLabel = computed(() => month.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))
const selectedLabel = computed(() =>
  selected.value.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
)
const dayKey = (day: Date) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`

const today = () => {
  month.value = new Date()
  selected.value = new Date()
}
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="PUBLISHING" title="Content calendar">
      <template #actions>
        <Button variant="subtle" size="icon" aria-label="Previous month" @click="month = addMonths(month, -1)">
          <Icon name="lucide:chevron-left" class="size-4" />
        </Button>
        <Button variant="glass" @click="today">Today</Button>
        <Button variant="subtle" size="icon" aria-label="Next month" @click="month = addMonths(month, 1)">
          <Icon name="lucide:chevron-right" class="size-4" />
        </Button>
      </template>
    </ConsolePageHeader>

    <!-- Dates depend on the viewer's time zone, so the calendar is rendered in the browser only -->
    <ClientOnly>
      <div class="mb-5 flex items-center gap-3">
        <Icon name="lucide:calendar-days" class="size-5 text-gold" />
        <h2 class="font-display text-xl">{{ monthLabel }}</h2>
      </div>

      <div class="grid grid-cols-7 border-l border-t border-border">
        <p v-for="name in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="name"
          class="border-b border-r border-border bg-glass py-3 text-center font-mono text-xs text-muted-foreground">
          {{ name }}
        </p>

        <button v-for="day in days" :key="day.toISOString()" type="button" :aria-label="dayKey(day)"
          :class="cn(
            'flex h-24 min-w-0 flex-col items-start justify-start gap-1 overflow-hidden border-b border-r border-border p-2 text-left transition-colors hover:bg-glass sm:h-32',
            isSameDay(day, selected) && 'bg-gold/10 ring-1 ring-inset ring-gold/40',
            !isSameMonth(day, month) && 'opacity-40',
          )" @click="selected = day">
          <span :class="cn('text-xs', isSameDay(day, new Date()) && 'font-bold text-gold')">{{ day.getDate() }}</span>

          <span v-for="event in eventsOn(day).slice(0, 2)" :key="event.id"
            :class="cn('w-full truncate rounded-sm px-1 text-[10px]', event.status === 'scheduled' ? 'bg-info/10 text-info' : 'bg-success/10 text-success')">
            {{ event.title }}
          </span>

          <span v-if="eventsOn(day).length > 2" class="text-[10px] text-muted-foreground">
            +{{ eventsOn(day).length - 2 }}
          </span>
        </button>
      </div>

      <section class="mt-8">
        <h2 class="mb-4 font-display text-lg">{{ selectedLabel }}</h2>

        <NuxtLink v-for="event in selectedEvents" :key="event.id"
          :to="event.kind === 'project' ? `/console/projects/${event.id}` : `/console/blog/${event.id}`"
          class="flex items-center gap-3 border-b border-border py-3 text-sm hover:text-gold">
          <span class="text-xs text-info">{{ event.kind }} · {{ event.status }}</span>
          {{ event.title }}
        </NuxtLink>

        <p v-if="!selectedEvents.length" class="text-sm text-muted-foreground">No content planned for this date.</p>
      </section>

      <template #fallback>
        <div class="skeleton h-96" />
      </template>
    </ClientOnly>
  </div>
</template>
