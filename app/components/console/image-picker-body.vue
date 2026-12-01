<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import { cn } from '~/lib/utils'

/**
 * Contents of the media picker. Kept separate so the media list is only requested while the
 * dialog is open (the dialog's content mounts lazily).
 */
const props = defineProps<{ accept: 'image' | 'document' | 'all' }>()
const emit = defineEmits<{ select: [url: string]; close: [] }>()

const api = useConsoleApi()
const search = ref('')
const debouncedSearch = refDebounced(search, 250)
const selected = ref<string | null>(null)
const fileInput = ref<HTMLInputElement>()

const { data, status } = useConsoleMedia(() => ({
  type: props.accept,
  search: debouncedSearch.value || undefined,
  pageSize: 48,
}))
const loading = computed(() => status.value === 'pending' && !data.value)

const upload = useConsoleMutation((file: File) => api.media.upload(file), {
  invalidate: [CONSOLE_KEYS.media],
  success: 'Uploaded',
  onSuccess: (asset) => {
    selected.value = asset.url
  },
})

const acceptAttr = computed(() =>
  props.accept === 'document' ? 'application/pdf' : props.accept === 'image' ? 'image/*' : 'image/*,application/pdf',
)

function onFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) upload.mutate(file)
  input.value = ''
}

function choose(url: string) {
  emit('select', url)
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-2">
      <div class="relative flex-1">
        <Icon name="lucide:search"
          class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input v-model="search" placeholder="Search files" class="pl-9" />
      </div>

      <input ref="fileInput" type="file" :accept="acceptAttr" class="hidden" @change="onFile">

      <Button variant="glass" :disabled="upload.pending.value" @click="fileInput?.click()">
        <Icon :name="upload.pending.value ? 'lucide:loader-circle' : 'lucide:upload'"
          :class="cn('size-4', upload.pending.value && 'animate-spin')" />
        Upload
      </Button>
    </div>

    <div class="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
      <template v-if="loading">
        <div v-for="i in 8" :key="i" class="skeleton aspect-4/3" />
      </template>

      <button v-for="asset in data?.items" :key="asset.id" type="button" :class="cn(
        'group relative aspect-4/3 overflow-hidden rounded-lg border bg-surface text-left transition-all',
        selected === asset.url ? 'border-gold ring-2 ring-gold/30' : 'border-border hover:border-gold/30',
      )" @click="selected = asset.url" @dblclick="choose(asset.url)">
        <img v-if="asset.mimeType.startsWith('image/')" :src="asset.url" :alt="asset.alt" loading="lazy"
          class="size-full object-cover">
        <div v-else class="flex size-full items-center justify-center font-mono text-xs text-muted-foreground">PDF</div>

        <span
          class="absolute inset-x-0 bottom-0 truncate bg-background/80 px-2 py-1 font-mono text-[10px] text-muted-foreground">
          {{ asset.filename }}
        </span>

        <span v-if="selected === asset.url"
          class="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-gold text-primary-foreground">
          <Icon name="lucide:check" class="size-3" />
        </span>
      </button>

      <p v-if="data && data.items.length === 0" class="col-span-full py-10 text-center text-sm text-muted-foreground">
        No files yet — upload one to get started.
      </p>
    </div>

    <div class="flex justify-end gap-2">
      <Button variant="ghost" @click="emit('close')">Cancel</Button>
      <Button variant="gold" :disabled="!selected" @click="selected && choose(selected)">Use this file</Button>
    </div>
  </div>
</template>
