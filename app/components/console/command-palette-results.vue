<script setup lang="ts">
/**
 * Content search results for the command palette. Mounted only while the palette is open
 * (CommandDialog content is lazy), so the lists are not fetched on every console page.
 */
const emit = defineEmits<{ go: [href: string] }>()

const { data: projects } = useConsoleProjects({ status: 'all', pageSize: 50 })
const { data: posts } = useConsolePosts({ status: 'all', pageSize: 50 })
const { data: technologies } = useConsoleTechnologies()
</script>

<template>
  <CommandGroup v-if="projects?.items.length" heading="Projects">
    <CommandItem v-for="project in projects.items" :key="project.id"
      :value="`project ${project.title} ${project.slug}`" @select="emit('go', `/console/projects/${project.id}`)">
      <Icon name="lucide:folder-kanban" />

      {{ project.title }}

      <CommandShortcut class="font-mono text-[10px]">
        {{ project.status }}
      </CommandShortcut>
    </CommandItem>
  </CommandGroup>

  <CommandGroup v-if="posts?.items.length" heading="Blog posts">
    <CommandItem v-for="post in posts.items" :key="post.id" :value="`post ${post.title} ${post.slug}`"
      @select="emit('go', `/console/blog/${post.id}`)">
      <Icon name="lucide:book-open-text" />

      <span class="truncate">
        {{ post.title }}
      </span>

      <CommandShortcut class="font-mono text-[10px]">
        {{ post.status }}
      </CommandShortcut>
    </CommandItem>
  </CommandGroup>

  <CommandGroup v-if="technologies?.length" heading="Technologies">
    <CommandItem v-for="tech in technologies" :key="tech.id" :value="`tech ${tech.name} ${tech.category ?? ''}`"
      @select="emit('go', '/console/technologies')">
      <ConsoleTechIcon :icon="tech.icon" :name="tech.name" class="size-4" />

      {{ tech.name }}

      <CommandShortcut class="font-mono text-[10px]">
        {{ tech.category ?? 'Other' }}
      </CommandShortcut>
    </CommandItem>
  </CommandGroup>
</template>
