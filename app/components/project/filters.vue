<script setup lang="ts">
defineProps<{
  query: string
  activeType: string
  activeStack: string
  allStacks: string[]
  allTypes: string[]

}>()

const emit = defineEmits<{
  'update:query': [value: string]
  'update:activeType': [value: string]
  'update:activeStack': [value: string]
}>()

const route = useRoute()
const activeType = computed(() => route.query.type);
const activeStack = computed(() => route.query.stack);
const query = computed(() => route.query.q)
</script>

<template>
  <div class="mt-12 space-y-5">
    <div class="relative">
      <Icon name="lucide:search" class="w-18 h-18 absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground" />

      <input v-model="query" placeholder="Search projects, stacks, descriptions..."
        class="w-full rounded-full glass-strong py-4 pl-14 pr-5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/50 focus:shadow-glow" />
    </div>

    <div class="space-y-3">
      <!-- <FilterRow label="Type" :options="['All', ...allTypes]" :active="activeType" @change="setActiveType" />

      <FilterRow label="Stack" :options="['All', ...allStacks]" :active="activeStack" @change="setActiveStack" /> -->
    </div>
  </div>
  <div class="mt-12 space-y-5">

  </div>
</template>
