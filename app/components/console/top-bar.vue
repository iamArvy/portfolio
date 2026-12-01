<script setup lang="ts">
import { ALL_CONSOLE_NAV } from '~/constants/console/nav'

const route = useRoute()
const { open: openPalette } = useCommandPalette()
const { logout } = useAuth()

// /console/projects/123 -> Console > Projects > Editor
const crumbs = computed(() => {
  const parts = route.path.split('/').filter(Boolean)

  const first = ALL_CONSOLE_NAV.find(
    (item) => item.to === `/console/${parts[1] ?? ''}`,
  )

  const breadcrumbs: {
    label: string
    to: string | null
  }[] = [
      {
        label: 'Console',
        to: '/console/overview',
      },
    ]

  if (first) {
    breadcrumbs.push({
      label: first.label,
      to: parts.length > 2 ? first.to : null,
    })
  }

  if (parts[2]) {
    breadcrumbs.push({
      label: parts[2] === 'new' ? 'New' : 'Editor',
      to: null,
    })
  }

  return breadcrumbs
})
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/75 px-3 backdrop-blur-xl md:px-5">
    <SidebarTrigger class="text-muted-foreground" />

    <!-- Breadcrumbs -->
    <nav aria-label="Breadcrumb" class="hidden min-w-0 items-center gap-1 text-sm md:flex">
      <span v-for="(crumb, index) in crumbs" :key="index" class="flex min-w-0 items-center gap-1">
        <Icon v-if="index > 0" name="lucide:chevron-right" class="size-3.5 text-muted-foreground/50" />

        <NuxtLink v-if="crumb.to" :to="crumb.to"
          class="truncate text-muted-foreground transition-colors hover:text-foreground">
          {{ crumb.label }}
        </NuxtLink>

        <span v-else class="truncate font-medium text-foreground">
          {{ crumb.label }}
        </span>
      </span>
    </nav>

    <div class="ml-auto flex items-center gap-1.5">
      <!-- Command Palette Trigger -->
      <button type="button" @click="openPalette"
        class="flex h-8 items-center gap-2 rounded-lg border border-border bg-glass px-2.5 text-sm text-muted-foreground transition-colors hover:border-gold/30 hover:text-foreground md:w-64">
        <Icon name="lucide:search" class="size-4" />

        <span class="hidden flex-1 text-left md:inline">
          Search or run a command
        </span>

        <kbd class="hidden rounded border border-border bg-background/60 px-1.5 font-mono text-[10px] md:inline">
          ⌘K
        </kbd>
      </button>

      <!-- Live Clock -->
      <ConsoleLiveClock class="hidden px-2 font-mono text-xs tabular-nums text-muted-foreground lg:inline" />

      <!-- Notifications -->
      <ConsoleNotificationsMenu />

      <!-- Quick Create -->
      <ConsoleQuickCreate />

      <!-- Profile Dropdown -->
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" aria-label="Profile menu" class="rounded-full">
            <span
              class="flex size-7 items-center justify-center rounded-full bg-gold/15 font-display text-[11px] font-semibold text-gold">
              OO
            </span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" class="w-56 border-border bg-popover">
          <DropdownMenuLabel>
            <p class="text-sm font-medium">
              Oluwaseyi Oke
            </p>

            <p class="font-mono text-[10px] font-normal text-muted-foreground">
              administrator
            </p>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem as-child>
            <NuxtLink to="/console/settings">
              <Icon name="lucide:settings" />
              Settings
            </NuxtLink>
          </DropdownMenuItem>

          <DropdownMenuItem as-child>
            <NuxtLink to="/" target="_blank" rel="noopener noreferrer">
              <Icon name="lucide:external-link" />
              Live website
            </NuxtLink>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem class="text-destructive focus:text-destructive" @select="logout">
            <Icon name="lucide:log-out" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </header>
</template>
