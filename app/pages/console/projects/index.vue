<script setup lang="ts">
definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Projects', 'Manage portfolio projects in Arvy Console.')
</script>

<template>
  <ConsoleContentList kind="project" />
</template>
