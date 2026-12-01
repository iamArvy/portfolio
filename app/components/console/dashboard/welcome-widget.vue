<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core'

const MESSAGES = [
  'Ship small, ship often.',
  'Make it work, make it right, make it fast.',
  "Today's refactor is tomorrow's velocity.",
  'Readable code is a gift to future you.',
  'Every bug is a story waiting to be written up.',
  'Simplicity is a prerequisite for reliability.',
  'Measure twice, deploy once.',
  'Good systems are boring in production.',
]

const now = useConsoleNow()
const { data: settings } = useConsoleSettings()

const index = ref(0)
onMounted(() => {
  index.value = Math.floor(Math.random() * MESSAGES.length)
})
useIntervalFn(() => {
  index.value = (index.value + 1) % MESSAGES.length
}, 9000)

const greeting = computed(() => {
  const hour = now.value?.getHours() ?? 9
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
})
const firstName = computed(() => settings.value?.profile.fullName.split(' ')[0] || 'Oluwaseyi')

const time = computed(() =>
  now.value ? now.value.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '--:--',
)
const seconds = computed(() => (now.value ? String(now.value.getSeconds()).padStart(2, '0') : '--'))
const dateLabel = computed(() =>
  now.value
    ? `${now.value.toLocaleDateString('en-GB', { weekday: 'long' })} · ${now.value.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
    : 'loading',
)
</script>

<template>
  <div class="relative overflow-hidden rounded-[inherit] px-6 py-7 md:px-8 md:py-9">
    <div class="grid-bg pointer-events-none absolute inset-0 opacity-50" />

    <div class="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 md:block" aria-hidden="true">
      <div class="relative size-40">
        <!-- Infinite rotation stays CSS; v-motion is for entrances -->
        <div class="absolute inset-0 animate-[spin_40s_linear_infinite] rounded-full border border-dashed border-gold/25" />
        <div class="absolute inset-5 rounded-full border border-gold/10" />
        <span class="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-glow" />

        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="font-mono text-2xl font-medium tabular-nums text-foreground">{{ time }}</span>
          <span class="font-mono text-[10px] tabular-nums text-muted-foreground">{{ seconds }}s</span>
        </div>
      </div>
    </div>

    <div class="relative max-w-xl">
      <p class="label-mono">{{ dateLabel }}</p>

      <h1 class="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
        <span class="text-gradient">{{ greeting }},</span> <span class="text-gold-gradient">{{ firstName }}</span>
      </h1>

      <p :key="index" v-motion v-bind="fadeUp()" class="mt-3 font-mono text-sm text-muted-foreground">
        <span class="text-gold">$</span> echo "{{ MESSAGES[index] }}"
      </p>
    </div>
  </div>
</template>
