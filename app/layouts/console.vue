<script setup lang="ts">
// Console-only theme overrides live in tailwind.css under [data-console]. The attribute goes on
// <html> (not a wrapper) so teleported dialogs, menus and popovers get them too.
useHead({
  htmlAttrs: { 'data-console': '' },
})

// Route protection can't be declared here (definePageMeta only works in pages), so every console
// page sets `definePageMeta({ layout: 'console', middleware: 'console' })`.
</script>

<template>
  <SidebarProvider>
    <ConsoleSideBar />

    <SidebarInset class="min-w-0 bg-background">
      <div class="pointer-events-none fixed inset-0 z-0 bg-hero opacity-70" />

      <div class="relative flex min-h-screen flex-col">
        <ConsoleTopBar />

        <main class="mx-auto w-full max-w-350 flex-1 px-4 py-6 md:px-8 md:py-8">
          <slot />
        </main>
      </div>
    </SidebarInset>

    <ConsoleCommandPalette />
  </SidebarProvider>
</template>
