<script setup lang="ts">
  definePageMeta({
    middleware: ['auth']
  })
</script>
<template>
  <main
    class="min-h-screen bg-linear-to-br from-background via-background to-muted/30 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <slot />
    </div>
  </main>
</template>
