<script setup lang="ts">
import { cn } from '~/lib/utils'
import { IDEA_STATUSES } from '~~/shared/constants/console'
import type { Idea, IdeaStatus } from '~~/shared/types/console'

defineProps<{ idea: Idea }>()

const emit = defineEmits<{
  pin: [idea: Idea]
  status: [idea: Idea, status: IdeaStatus]
  convert: [idea: Idea, kind: 'project' | 'post']
  edit: [idea: Idea]
  delete: [idea: Idea]
}>()
</script>

<template>
  <article class="panel p-4">
    <div class="flex items-center justify-between">
      <span class="font-mono text-[10px] text-info">{{ idea.category }} · {{ idea.priority }}</span>

      <Button size="icon-sm" variant="ghost" :aria-label="`Pin ${idea.title}`" @click="emit('pin', idea)">
        <Icon name="lucide:pin" :class="cn('size-4', idea.pinned && 'text-gold')" />
      </Button>
    </div>

    <h3 class="my-3 font-display text-lg font-medium">{{ idea.title }}</h3>

    <div class="line-clamp-3 text-sm text-muted-foreground">
      <ConsoleMarkdown :content="idea.description" />
    </div>

    <div class="my-4 flex flex-wrap gap-2">
      <span v-for="tag in idea.tags" :key="tag" class="text-[10px] text-gold">#{{ tag }}</span>
    </div>

    <ConsoleSelect label="Idea status" :model-value="idea.status" :options="IDEA_STATUSES"
      @update:model-value="(value: string) => emit('status', idea, value as IdeaStatus)" />

    <div class="mt-3 flex gap-1 border-t border-border pt-3">
      <Button size="icon-sm" variant="ghost" :aria-label="`Convert ${idea.title} to project`"
        @click="emit('convert', idea, 'project')">
        <Icon name="lucide:folder-plus" class="size-4" />
      </Button>
      <Button size="icon-sm" variant="ghost" :aria-label="`Convert ${idea.title} to article`"
        @click="emit('convert', idea, 'post')">
        <Icon name="lucide:book-open-text" class="size-4" />
      </Button>

      <Button class="ml-auto" size="icon-sm" variant="ghost" :aria-label="`Edit ${idea.title}`" @click="emit('edit', idea)">
        <Icon name="lucide:pencil" class="size-4" />
      </Button>
      <Button size="icon-sm" variant="ghost" :aria-label="`Delete ${idea.title}`" @click="emit('delete', idea)">
        <Icon name="lucide:trash-2" class="size-4" />
      </Button>
    </div>
  </article>
</template>
