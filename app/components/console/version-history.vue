<script setup lang="ts">
import type { ContentVersion, VersionEntity } from '~~/shared/types/console'
import { cn } from '~/lib/utils'

/** Version history drawer: list, view and restore earlier versions. Restoring creates a new version. */
const props = defineProps<{
  entityType: VersionEntity
  /** Undefined (e.g. a project that is not saved yet) disables the button. */
  entityId?: string
  /** Extra key prefixes to refresh after a restore. */
  invalidate?: string[]
}>()

const emit = defineEmits<{ restored: [] }>()

const api = useConsoleApi()
const open = ref(false)
const selected = ref<ContentVersion | null>(null)
const confirm = ref(false)

const { data: versions, status } = useConsoleVersions(
  () => props.entityType,
  () => (open.value ? props.entityId : undefined),
)
const loading = computed(() => status.value === 'pending' && !versions.value)

const restore = useConsoleMutation((id: string) => api.versions.restore(id), {
  invalidate: [CONSOLE_KEYS.projects, CONSOLE_KEYS.posts, CONSOLE_KEYS.settings, ...(props.invalidate ?? [])],
  success: () => `Restored version ${selected.value?.version ?? ''}`,
  onSuccess: () => {
    selected.value = null
    emit('restored')
  },
})

const snapshot = computed(() => {
  const value = selected.value?.snapshot
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
})
const hasTitle = computed(() => typeof snapshot.value?.title === 'string')
</script>

<template>
  <Sheet v-model:open="open">
    <SheetTrigger as-child>
      <Button variant="subtle" size="sm" :disabled="!entityId">
        <Icon name="lucide:history" class="size-4" /> History
      </Button>
    </SheetTrigger>

    <SheetContent class="w-full overflow-y-auto border-border bg-popover sm:max-w-xl">
      <SheetHeader>
        <SheetTitle class="font-display">Version history</SheetTitle>
        <SheetDescription>
          Every save keeps the previous version. Restoring never deletes the current one.
        </SheetDescription>
      </SheetHeader>

      <div class="grid gap-4 px-4 pb-4">
        <div class="max-h-[32vh] space-y-1 overflow-y-auto pr-1">
          <template v-if="loading">
            <div v-for="i in 4" :key="i" class="skeleton h-12" />
          </template>

          <p v-if="versions?.length === 0" class="py-8 text-center text-sm text-muted-foreground">
            No earlier versions yet. They appear after your first save.
          </p>

          <button v-for="version in versions" :key="version.id" type="button" :class="cn(
            'flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors',
            selected?.id === version.id ? 'border-gold/40 bg-gold/5' : 'border-transparent hover:bg-glass',
          )" @click="selected = version">
            <span class="rounded-md bg-glass px-1.5 py-0.5 font-mono text-[11px] text-gold">v{{ version.version
              }}</span>

            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm">{{ version.changeDescription }}</span>
              <span class="block font-mono text-[10px] text-muted-foreground">
                {{ version.author }} · {{ formatRelative(version.createdAt) }}
              </span>
            </span>
          </button>
        </div>

        <div v-if="selected" class="space-y-3 border-t border-border pt-4">
          <div class="flex items-center justify-between">
            <p class="label-mono">Viewing v{{ selected.version }} · {{ formatDateTime(selected.createdAt) }}</p>

            <Button size="sm" variant="gold" :disabled="restore.pending.value" @click="confirm = true">
              <Icon name="lucide:rotate-ccw" class="size-4" /> Restore
            </Button>
          </div>

          <div v-if="hasTitle && snapshot" class="space-y-3">
            <p class="font-display text-lg font-semibold">{{ snapshot.title }}</p>

            <p v-if="typeof snapshot.description === 'string'" class="text-sm text-muted-foreground">
              {{ snapshot.description }}
            </p>
            <p v-if="typeof snapshot.excerpt === 'string'" class="text-sm text-muted-foreground">
              {{ snapshot.excerpt }}
            </p>

            <div v-if="typeof snapshot.content === 'string'"
              class="max-h-[40vh] overflow-y-auto rounded-lg border border-border bg-surface p-4">
              <ConsoleMarkdown :content="snapshot.content" />
            </div>
          </div>

          <pre v-else
            class="max-h-[50vh] overflow-auto rounded-lg border border-border bg-surface p-3 font-mono text-[11px] text-muted-foreground">{{ JSON.stringify(snapshot, null, 2) }}</pre>
        </div>
      </div>

      <ConsoleConfirmDialog v-model:open="confirm" :title="`Restore version ${selected?.version}?`"
        description="The current content is saved as a new version first, so you can always go back."
        confirm-label="Restore" :destructive="false" @confirm="selected && restore.mutate(selected.id)" />
    </SheetContent>
  </Sheet>
</template>
