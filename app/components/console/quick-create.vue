<script setup lang="ts">
const ACTIONS = [
  { label: 'New project', icon: 'lucide:folder-plus', to: '/console/projects/new' },
  { label: 'Write blog post', icon: 'lucide:book-open-text', to: '/console/blog/new' },
  { label: 'Add technology', icon: 'lucide:layers', to: '/console/technologies?new=true' },
  { label: 'Upload media', icon: 'lucide:upload', to: '/console/media?upload=true' },
  { label: 'Add idea', icon: 'lucide:lightbulb', to: '/console/ideas?new=true' },
]

const WEBSITE_ACTIONS = [
  { label: 'Edit homepage', icon: 'lucide:house', to: '/console/website?tab=homepage' },
  { label: 'Update availability', icon: 'lucide:radio', to: '/console/website?tab=availability' },
]
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="gold" size="sm" class="rounded-lg">
        <Icon name="lucide:plus" class="size-4" />
        <span class="hidden sm:inline">Create</span>
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="w-56 border-border bg-popover">
      <DropdownMenuLabel class="label-mono">Quick create</DropdownMenuLabel>

      <DropdownMenuItem v-for="action in ACTIONS" :key="action.to" @select="navigateTo(action.to)">
        <Icon :name="action.icon" class="size-4" /> {{ action.label }}
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem v-for="action in WEBSITE_ACTIONS" :key="action.to" @select="navigateTo(action.to)">
        <Icon :name="action.icon" class="size-4" /> {{ action.label }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
