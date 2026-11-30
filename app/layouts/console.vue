<script setup lang="ts">
definePageMeta({
  middleware: 'console',
})

</script>

<template>
  <SidebarProvider>
    <ConsoleSidebar />

    <SidebarInset class="min-w-0 bg-background">
      <div class="pointer-events-none fixed inset-0 z-0 bg-hero opacity-70" />

      <div class="relative flex min-h-screen flex-col">
        <ConsoleTopbar />

        <main class="mx-auto w-full max-w-350 flex-1 px-4 py-6 md:px-8 md:py-8">
          <slot />
        </main>
      </div>
    </SidebarInset>

    <ConsoleCommandPalette />
  </SidebarProvider>
</template>