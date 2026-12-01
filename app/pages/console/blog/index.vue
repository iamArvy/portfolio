<script setup lang="ts">
definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Blog', 'Manage blog articles in Arvy Console.')
</script>

<template>
  <ConsoleContentList kind="post" />
</template>
