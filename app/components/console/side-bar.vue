<script setup lang="ts">
// import { PORTFOLIO_URL } from '@/lib/portfolio'
import { useSidebar } from '../ui/sidebar'
import { CONSOLE_NAV_GROUPS } from '~/constants/console/nav'

const route = useRoute()
const { logout } = useAuth()

const { state, isMobile, setOpenMobile } = useSidebar()

const collapsed = computed(
  () => state.value === 'collapsed' && !isMobile.value,
)

const isActive = (path: string) => {
  return (
    route.path === path ||
    route.path.startsWith(`${path}/`)
  )
}

const closeMobileSidebar = () => {
  setOpenMobile(false)
}

const handleLogout = async () => {
  closeMobileSidebar()
  await logout()
}
</script>

<template>
  <Sidebar collapsible="icon" class="border-sidebar-border">
    <!-- Header -->
    <SidebarHeader class="px-3 py-4">
      <NuxtLink to="/overview" @click="closeMobileSidebar"
        class="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <CommandLogo :collapsed="collapsed" />
      </NuxtLink>
    </SidebarHeader>

    <!-- Navigation -->
    <SidebarContent>
      <SidebarGroup v-for="group in CONSOLE_NAV_GROUPS" :key="group.label" class="py-1">
        <SidebarGroupLabel class="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">
          {{ group.label }}
        </SidebarGroupLabel>

        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem v-for="item in group.items" :key="item.to">
              <SidebarMenuButton :is-active="isActive(item.to)" :tooltip="item.label"
                class="relative data-[active=true]:text-foreground data-[active=true]:before:absolute data-[active=true]:before:left-0 data-[active=true]:before:top-1/2 data-[active=true]:before:h-4 data-[active=true]:before:w-0.5 data-[active=true]:before:-translate-y-1/2 data-[active=true]:before:rounded-full data-[active=true]:before:bg-gold"
                as-child>
                <NuxtLink :to="item.to" @click="closeMobileSidebar">
                  <component :is="item.icon" :class="isActive(item.to) ? 'text-gold' : ''" />

                  <span>{{ item.label }}</span>
                </NuxtLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>

    <!-- Footer -->
    <SidebarFooter class="pb-3">
      <SidebarMenu>
        <SidebarMenuItem>
          <!-- <SidebarMenuButton as-child tooltip="Open live portfolio">
            <a :href="PORTFOLIO_URL" target="_blank" rel="noopener noreferrer">
              <Icon name="lucide:external-link" />
              <span>Live portfolio</span>
            </a>
          </SidebarMenuButton> -->
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton size="lg" tooltip="Log out" class="mt-1 border border-sidebar-border bg-glass"
            @click="handleLogout">
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold/15 font-display text-xs font-semibold text-gold">
              OO
            </span>

            <span class="flex min-w-0 flex-1 flex-col text-left leading-tight">
              <span class="truncate text-sm font-medium">
                Oluwaseyi Oke
              </span>

              <span class="truncate font-mono text-[10px] text-muted-foreground">
                admin · signed in
              </span>
            </span>

            <LogOut class="text-muted-foreground" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>