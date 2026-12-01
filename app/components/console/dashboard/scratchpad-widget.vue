<script setup lang="ts">
const { prefs, save } = useConsoleDashboard()

const notes = ref(prefs.value?.notes ?? '')

// Saves 700 ms after you stop typing
useAutosave(notes, (value) => (prefs.value ? save({ ...prefs.value, notes: value }) : undefined), { delay: 700 })
</script>

<template>
  <Textarea v-model="notes" aria-label="Scratchpad notes" placeholder="What's on your mind?"
    class="min-h-48 resize-none border-0 bg-transparent font-mono text-sm" />
</template>
