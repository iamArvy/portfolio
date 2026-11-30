<script setup lang="ts">
import { ALL_CONSOLE_NAV } from '~/constants/console/nav'

// import { PORTFOLIO_URL } from '@/lib/portfolio'

const route = useRoute()
const { open: openPalette } = useCommandPalette()
const { logout } = useAuth()

const crumbs = computed(() => {
  const parts = route.path.split('/').filter(Boolean)

  const first = ALL_CONSOLE_NAV.find(
    (item) => item.to === `/${parts[0] ?? ''}`,
  )

  const breadcrumbs: {
    label: string
    to: string | null
  }[] = [
      {
        label: 'Console',
        to: '/overview',
      },
    ]

  if (first) {
    breadcrumbs.push({
      label: first.label,
      to: parts.length > 1 ? first.to : null,
    })
  }

  if (parts[1]) {
    breadcrumbs.push({
      label: parts[1] === 'new' ? 'New' : 'Editor',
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
        <ChevronRight v-if="index > 0" class="size-3.5 text-muted-foreground/50" />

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
        <Search class="size-4" />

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
            <NuxtLink to="/settings">
              <Settings />
              Settings
            </NuxtLink>
          </DropdownMenuItem>

          <!-- <DropdownMenuItem as-child>
            <a :href="PORTFOLIO_URL" target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Live portfolio
            </a>
          </DropdownMenuItem> -->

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