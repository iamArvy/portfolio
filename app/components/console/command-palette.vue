<script setup lang="ts">
import type { NavigationFailure } from 'vue-router'
import { ALL_CONSOLE_NAV } from '~/constants/console/nav'

const { isOpen, close, toggle } = useCommandPalette()

const { logout } = useAuth()
const githubUrl = `https://github.com/${useAppConfig().githubUsername}`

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
  // logout() also sends you to /console/login
  run(() => logout())
}

const COMMAND_ACTION_ITEMS = [
  {
    label: 'Create project',
    icon: 'lucide:folder-plus',
    action: () => go('/console/projects/new'),
  },
  {
    label: 'Create blog post',
    icon: 'lucide:pen-line',
    action: () => go('/console/blog/new'),
  },
  {
    label: 'Add technology',
    icon: 'lucide:layers',
    action: () => go('/console/technologies?new=true'),
  },
  {
    label: 'Upload media',
    icon: 'lucide:upload',
    action: () => go('/console/media?upload=true'),
  },
  {
    label: 'Add idea',
    icon: 'lucide:lightbulb',
    action: () => go('/console/ideas?new=true'),
  },
  {
    label: 'Edit profile',
    icon: 'lucide:user-round',
    action: () => go('/console/website?tab=profile'),
  },
  {
    label: 'Customize dashboard widgets',
    icon: 'lucide:layout-grid',
    action: () => go('/console/overview?customize=true'),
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
          <Icon :name="item.icon" />

          {{ item.label }}

          <CommandShortcut class="font-mono text-[10px]">
            {{ item.group }}
          </CommandShortcut>
        </CommandItem>
      </CommandGroup>

      <!-- Projects, posts and technologies (loaded while the palette is open) -->
      <ConsoleCommandPaletteResults @go="go" />

      <CommandSeparator />

      <!-- External links and session -->
      <CommandGroup heading="Links & session">
        <CommandItem value="open public website" @select="external('/')">
          <Icon name="lucide:external-link" />
          Open public website
        </CommandItem>

        <CommandItem value="open github" @select="external(githubUrl)">
          <Icon name="lucide:github" />
          Open GitHub
        </CommandItem>

        <CommandItem value="log out" @select="handleLogout">
          <Icon name="lucide:log-out" />
          Log out
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </CommandDialog>
</template>
