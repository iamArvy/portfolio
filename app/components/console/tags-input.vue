<script setup lang="ts">
/** Comma-separated text input that edits a string array (`v-model` is the array). */
const model = defineModel<string[]>({ default: () => [] })

const parse = (text: string) => text.split(',').map((tag) => tag.trim()).filter(Boolean)

// Local text so typing a comma or space is not eaten by re-formatting the array
const text = ref(model.value.join(', '))

watch(text, (value) => {
  model.value = parse(value)
})

watch(model, (value) => {
  if (parse(text.value).join('\u0000') !== value.join('\u0000')) text.value = value.join(', ')
})
</script>

<template>
  <Input v-model="text" placeholder="nuxt, backend, devops" />
</template>
