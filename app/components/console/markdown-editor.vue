<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { markdown } from '@codemirror/lang-markdown'
import { oneDark } from '@codemirror/theme-one-dark'

/** Markdown editor (CodeMirror) with a small insert toolbar. `v-model` is the markdown text. */
const model = defineModel<string>({ default: '' })

// Client-only: loaded lazily so the editor code never runs on the server
const Codemirror = defineAsyncComponent(() => import('vue-codemirror').then((m) => m.Codemirror))
const extensions = [markdown(), oneDark]

const TOOLS = [
  { icon: 'lucide:bold', label: 'Bold', text: '**bold text**' },
  { icon: 'lucide:italic', label: 'Italic', text: '*italic text*' },
  { icon: 'lucide:link-2', label: 'Insert link', text: '[link](https://)' },
  { icon: 'lucide:code-xml', label: 'Code block', text: '\n```js\n\n```' },
  { icon: 'lucide:list', label: 'List', text: '\n- item\n' },
]
</script>

<template>
  <div>
    <div class="flex items-center gap-1 border-b border-border pb-2">
      <Button v-for="tool in TOOLS" :key="tool.label" type="button" size="icon-sm" variant="ghost" :title="tool.label"
        :aria-label="tool.label" @click="model = model + tool.text">
        <Icon :name="tool.icon" class="size-4" />
      </Button>

      <span class="ml-auto font-mono text-xs text-muted-foreground">{{ countWords(model) }} words</span>
    </div>

    <ClientOnly>
      <Codemirror v-model="model" :extensions="extensions" :style="{ minHeight: '350px' }" :tab-size="2"
        aria-label="Markdown content" />

      <template #fallback>
        <div class="skeleton mt-2 h-88" />
      </template>
    </ClientOnly>
  </div>
</template>
