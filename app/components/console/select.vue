<script setup lang="ts">
/** Native <select> with a label (the source's `Choice`). Underscores in values display as spaces. */
type Option = string | { value: string; label: string }

const props = defineProps<{
  label?: string
  options: readonly Option[]
  /** Forwarded to the <select> so a form <Label for> points at it. */
  id?: string
}>()

const model = defineModel<string>({ default: '' })

const normalized = computed(() =>
  props.options.map((option) =>
    typeof option === 'string' ? { value: option, label: option.replaceAll('_', ' ') } : option,
  ),
)
</script>

<template>
  <label class="block space-y-2 text-sm">
    <span v-if="label" class="text-muted-foreground">{{ label }}</span>

    <select :id="id" v-model="model" :aria-label="label"
      class="h-10 w-full rounded-md border border-input bg-background px-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <option v-for="option in normalized" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </label>
</template>
