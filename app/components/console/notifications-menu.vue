<script setup lang="ts">
// Needs shadcn-vue's popover (not in your project yet, see "Missing components").
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import type { AppNotification } from '~~/shared/types/console'
import { cn } from '~/lib/utils'

const api = useConsoleApi()
const { data } = useConsoleNotifications()

const unread = computed(() => data.value?.filter((n) => !n.read).length ?? 0)

const options = { invalidate: [CONSOLE_KEYS.notifications], sideEffects: false, silent: true }
const markAll = useConsoleMutation(() => api.notifications.markAllRead(), options)
const markRead = useConsoleMutation((id: string) => api.notifications.markRead(id), options)
const remove = useConsoleMutation((id: string) => api.notifications.remove(id), options)

const DOT: Record<string, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-destructive',
  info: 'bg-info',
}

function openNotification(notification: AppNotification) {
  if (!notification.read) markRead.mutate(notification.id)
  if (notification.link) navigateTo(notification.link)
}
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="ghost" size="icon-sm" class="relative"
        :aria-label="`Notifications${unread ? `, ${unread} unread` : ''}`">
        <Icon name="lucide:bell" class="size-4" />

        <span v-if="unread > 0"
          class="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-gold font-mono text-[9px] font-bold text-primary-foreground">
          {{ unread > 9 ? '9+' : unread }}
        </span>
      </Button>
    </PopoverTrigger>

    <PopoverContent align="end" class="w-80 border-border bg-popover p-0">
      <div class="flex items-center justify-between border-b border-border px-4 py-3">
        <p class="font-display text-sm font-semibold">Notifications</p>

        <Button variant="ghost" size="sm" :disabled="!unread" @click="markAll.mutate()">
          <Icon name="lucide:check-check" class="size-4" /> Mark all read
        </Button>
      </div>

      <div class="max-h-96 overflow-y-auto">
        <p v-if="!data?.length" class="px-4 py-10 text-center text-sm text-muted-foreground">
          You're all caught up.
        </p>

        <div v-for="notification in data" :key="notification.id"
          :class="cn('group flex gap-3 border-b border-border/60 px-4 py-3 last:border-0', !notification.read && 'bg-glass')">
          <span
            :class="cn('mt-1.5 size-2 shrink-0 rounded-full', notification.read ? 'bg-muted-foreground/30' : DOT[notification.type])" />

          <button type="button" class="min-w-0 flex-1 text-left" @click="openNotification(notification)">
            <p class="text-sm font-medium text-foreground">{{ notification.title }}</p>
            <p class="mt-0.5 text-xs text-muted-foreground">{{ notification.body }}</p>
            <p class="mt-1 font-mono text-[10px] text-muted-foreground/70">{{ formatRelative(notification.createdAt) }}
            </p>
          </button>

          <button type="button" aria-label="Dismiss"
            class="self-start text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus:opacity-100 group-hover:opacity-100"
            @click="remove.mutate(notification.id)">
            <Icon name="lucide:x" class="size-3.5" />
          </button>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
