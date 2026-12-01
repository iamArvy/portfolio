<script setup lang="ts">
const now = useConsoleNow()
</script>

<template>
  <span>
    {{ now ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--:--' }}
  </span>
</template>
