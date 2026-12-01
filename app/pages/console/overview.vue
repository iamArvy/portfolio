<script setup lang="ts">
definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Overview', 'Your Arvy Console dashboard.')
</script>

<template>
  <ConsoleDashboard />
</template>
