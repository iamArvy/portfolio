<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import type { MediaAsset } from '~~/shared/types/console'

definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Media library', 'Manage uploaded images and files in Arvy Console.')

const route = useRoute()
const api = useConsoleApi()
const toast = useToast()
const { copy } = useClipboard()

const PAGE_SIZE = 24

const search = ref('')
const type = ref<'all' | 'image' | 'document'>('all')
const page = ref(1)
const selected = ref<MediaAsset | null>(null)
const fileInput = ref<HTMLInputElement>()

const deleting = ref<MediaAsset | null>(null)
const deleteOpen = ref(false)
const forceOpen = ref(false)

const params = computed(() => ({
  search: search.value || undefined,
  type: type.value,
  page: page.value,
  pageSize: PAGE_SIZE,
}))
const { data, status } = useConsoleMedia(params)
const loading = computed(() => status.value === 'pending' && !data.value)

watch([search, type], () => {
  page.value = 1
})

// ?upload=true (quick create) opens the file picker (some browsers only allow this after a click)
onMounted(() => {
  if (queryFlag(route.query.upload)) fileInput.value?.click()
})

const upload = useConsoleMutation(
  async (files: File[]) => {
    for (const file of files) await api.media.upload(file)
  },
  { invalidate: [CONSOLE_KEYS.media], success: 'Files uploaded', error: 'Upload failed' },
)

const remove = useConsoleMutation((vars: { id: string; force: boolean }) => api.media.remove(vars.id, { force: vars.force }), {
  invalidate: [CONSOLE_KEYS.media, CONSOLE_KEYS.projects, CONSOLE_KEYS.posts, CONSOLE_KEYS.settings],
  silent: true,
})

function onFiles(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  if (files.length) upload.mutate(files)
  input.value = ''
}

function onDrop(event: DragEvent) {
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (files.length) upload.mutate(files)
}

async function copyUrl(asset: MediaAsset) {
  await copy(`${window.location.origin}${asset.url}`)
  toast.success('URL copied')
}

function askDelete(asset: MediaAsset) {
  deleting.value = asset
  deleteOpen.value = true
}

/** Plain delete first; if the file is still used (409), offer to delete it anyway. */
async function confirmDelete(force: boolean) {
  const asset = deleting.value
  if (!asset) return

  try {
    await remove.mutateAsync({ id: asset.id, force })
    toast.success('File removed')
    deleting.value = null
    selected.value = null
  } catch (error) {
    if (apiErrorStatus(error) === 409 && !force) forceOpen.value = true
    else toast.error('Could not delete file', apiErrorMessage(error))
  }
}
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="ASSET WORKSPACE" title="Media library">
      <template #actions>
        <Button variant="gold" :disabled="upload.pending.value" @click="fileInput?.click()">
          <Icon name="lucide:upload" class="size-4" /> {{ upload.pending.value ? 'Uploading…' : 'Upload files' }}
        </Button>
      </template>
    </ConsolePageHeader>

    <input ref="fileInput" type="file" multiple accept="image/*,application/pdf" class="hidden" @change="onFiles">

    <div class="mb-6 flex flex-wrap items-end gap-3">
      <Input v-model="search" class="min-w-48 flex-1" aria-label="Search media" placeholder="Search files…" />

      <div class="w-36">
        <ConsoleSelect v-model="type" label="File type" :options="['all', 'image', 'document']" />
      </div>
    </div>

    <div
      class="mb-6 flex min-h-24 items-center justify-center gap-3 rounded-lg border border-dashed border-gold/30 bg-gold/5 text-sm text-muted-foreground"
      @dragover.prevent @drop.prevent="onDrop">
      <Icon name="lucide:upload" class="size-5 text-gold" /> Drop images or PDF files here (max 4 MB each)
    </div>

    <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
      <template v-if="loading">
        <div v-for="i in 4" :key="i" class="skeleton aspect-square" />
      </template>

      <article v-for="asset in data?.items" :key="asset.id" class="panel overflow-hidden">
        <button type="button" class="block w-full" :aria-label="`Inspect ${asset.filename}`" @click="selected = asset">
          <img v-if="asset.mimeType.startsWith('image/')" :src="asset.url" :alt="asset.alt || asset.filename"
            loading="lazy" class="aspect-4/3 w-full object-cover">

          <div v-else class="flex aspect-4/3 w-full items-center justify-center bg-glass">
            <Icon name="lucide:file-text" class="size-12 text-info" />
          </div>
        </button>

        <div class="p-3">
          <p class="truncate text-sm">{{ asset.filename }}</p>

          <div class="mt-2 flex items-center gap-1">
            <span class="mr-auto font-mono text-[10px] text-muted-foreground">
              {{ formatBytes(asset.size) }}{{ asset.width ? ` · ${asset.width}×${asset.height}` : '' }}
            </span>

            <Button size="icon-sm" variant="ghost" :aria-label="`Copy ${asset.filename} URL`" @click="copyUrl(asset)">
              <Icon name="lucide:copy" class="size-4" />
            </Button>
            <Button size="icon-sm" variant="ghost" :aria-label="`Delete ${asset.filename}`" @click="askDelete(asset)">
              <Icon name="lucide:trash-2" class="size-4" />
            </Button>
          </div>
        </div>
      </article>
    </div>

    <p v-if="data?.items.length === 0" class="py-12 text-center text-muted-foreground">No files found.</p>

    <footer class="mt-6 flex justify-between text-xs text-muted-foreground">
      <span>{{ data?.total ?? 0 }} files</span>

      <div class="flex gap-2">
        <Button variant="subtle" :disabled="page === 1" @click="page--">Previous</Button>
        <Button variant="subtle" :disabled="page * PAGE_SIZE >= (data?.total ?? 0)" @click="page++">Next</Button>
      </div>
    </footer>

    <ConsoleMediaDetailsDialog :asset="selected" @close="selected = null" />

    <ConsoleConfirmDialog v-model:open="deleteOpen" title="Delete file?"
      description="The file is removed from the media library and storage." @confirm="confirmDelete(false)" />

    <ConsoleConfirmDialog v-model:open="forceOpen" title="File is still in use"
      :description="`${deleting?.filename ?? 'This file'} is referenced by your content. Deleting it will leave broken images. Delete anyway?`"
      confirm-label="Delete anyway" @confirm="confirmDelete(true)" />
  </div>
</template>
