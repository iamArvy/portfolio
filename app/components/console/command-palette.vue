<script setup lang="ts">

// import { GITHUB_URL, PORTFOLIO_URL } from '@/lib/portfolio'
// import {
//   usePosts,
//   useProjects,
//   useTechnologies,
// } from '@/lib/queries'
import type { NavigationFailure } from 'vue-router'
import { ALL_CONSOLE_NAV } from '~/constants/console/nav'

const { isOpen, close, toggle } = useCommandPalette()

const { logout } = useAuth()

// const projects = useProjects({ status: 'all' })
// const posts = usePosts({ status: 'all' })
// const techs = useTechnologies()

// Keyboard shortcut
const handleKeydown = (event: KeyboardEvent) => {
  if (
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === 'k'
  ) {
    event.preventDefault()
    toggle()
  }

  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

// Command helpers
const run = (fn: () => void | Promise<void | boolean | NavigationFailure> | boolean | NavigationFailure) => {
  close()
  fn()
}

const go = (href: string) => {
  run(() => navigateTo(href))
}

const external = (url: string) => {
  run(() => {
    window.open(url, '_blank', 'noopener,noreferrer')
  })
}

const handleLogout = () => {
  run(async () => {
    await logout()
    await navigateTo('/login')
  })
}

const COMMAND_ACTION_ITEMS = [
  {
    label: 'Create project',
    icon: 'lucide:folder-plus',
    action: () => go('/projects/new'),
  },
  {
    label: 'Create blog post',
    icon: 'lucide:pen-line',
    action: () => go('/blog/new'),
  },
  {
    label: 'Add technology',
    icon: 'lucide:layers',
    action: () => go('/technologies?new=true'),
  },
  {
    label: 'Upload media',
    icon: 'lucide:upload',
    action: () => go('/media?upload=true'),
  },
  {
    label: 'Add idea',
    icon: 'lucide:lightbulb',
    action: () => go('/ideas?new=true'),
  },
  {
    label: 'Edit profile',
    icon: 'lucide:user-round',
    action: () => go('/website?tab=profile'),
  },
  {
    label: 'View deployments',
    icon: 'lucide:rocket',
    action: () => go('/deployments'),
  },
  {
    label: 'Customize dashboard widgets',
    icon: 'lucide:layout-grid',
    action: () => go('/overview?customize=true'),
  },
]

</script>

<template>
  <CommandDialog :open="isOpen" @update:open="(value: any) => (isOpen = value)">
    <CommandInput placeholder="Type a command or search projects, posts, tech…" />

    <CommandList class="max-h-105">
      <CommandEmpty>No results.</CommandEmpty>

      <!-- Actions -->
      <CommandGroup heading="Actions">
        <CommandItem v-for="{ label, icon, action } in COMMAND_ACTION_ITEMS" :key="label" :value="label"
          @select="action()">
          <Icon :name="icon" />
          {{ label }}
        </CommandItem>
      </CommandGroup>

      <CommandSeparator />

      <!-- Navigation -->
      <CommandGroup heading="Navigate">
        <CommandItem v-for="item in ALL_CONSOLE_NAV" :key="item.to" :value="`${item.label} ${item.keywords ?? ''}`"
          @select="go(item.to)">
          <component :is="item.icon" />

          {{ item.label }}

          <CommandShortcut class="font-mono text-[10px]">
            {{ item.group }}
          </CommandShortcut>
        </CommandItem>
      </CommandGroup>

      <!-- Projects -->
      <!-- <CommandGroup v-if="projects.data.value?.items.length" heading="Projects">
        <CommandItem v-for="project in projects.data.value.items" :key="project.id"
          :value="`project ${project.title} ${project.slug}`" @select="go(`/projects/${project.id}`)">
          <Icon name="lucide:folder-kanban" />

          {{ project.title }}

          <CommandShortcut class="font-mono text-[10px]">
            {{ project.status }}
          </CommandShortcut>
        </CommandItem>
      </CommandGroup> -->

      <!-- Blog posts -->
      <!-- <CommandGroup v-if="posts.data.value?.items.length" heading="Blog posts">
        <CommandItem v-for="post in posts.data.value.items" :key="post.id" :value="`post ${post.title} ${post.slug}`"
          @select="go(`/blog/${post.id}`)">
          <Icon name="lucide:book-open-text" />

          <span class="truncate">
            {{ post.title }}
          </span>

          <CommandShortcut class="font-mono text-[10px]">
            {{ post.status }}
          </CommandShortcut>
        </CommandItem>
      </CommandGroup> -->

      <!-- Technologies -->
      <!-- <CommandGroup v-if="techs.data.value?.length" heading="Technologies">
        <CommandItem v-for="tech in techs.data.value" :key="tech.id" :value="`tech ${tech.name} ${tech.category}`"
          @select="go('/technologies')">
          <TechIcon :icon="tech.icon" :name="tech.name" class="size-4" />

          {{ tech.name }}

          <CommandShortcut class="font-mono text-[10px]">
            {{ tech.category }}
          </CommandShortcut>
        </CommandItem>
      </CommandGroup> -->

      <!-- <CommandSeparator /> -->

      <!-- External links and session -->
      <CommandGroup heading="Links & session">
        <!-- <CommandItem @select="external(PORTFOLIO_URL)">
          <ExternalLink />
          Open public website
        </CommandItem>

        <CommandItem @select="external(GITHUB_URL)">
          <Github />
          Open GitHub
        </CommandItem> -->

        <CommandItem @select="handleLogout" value="">
          <Icon name="lucide:log-out" />
          Log out
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </CommandDialog>
</template>