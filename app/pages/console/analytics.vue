<script setup lang="ts">
definePageMeta({
  layout: 'console',
  middleware: 'console',
})

useConsoleHead('Analytics', 'Portfolio insights in Arvy Console.')

const range = ref('Last 30 days')
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="PORTFOLIO INSIGHTS" title="Analytics">
      <template #actions>
        <ConsoleSelect v-model="range" label="Period" :options="['Last 7 days', 'Last 30 days', 'Last 90 days']" />
      </template>
    </ConsolePageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="label in ['Visitors', 'Page views', 'Average visit', 'Bounce rate']" :key="label" class="panel p-5">
        <p class="label-mono">{{ label }}</p>
        <p class="my-3 font-display text-3xl text-muted-foreground">—</p>
        <p class="text-xs text-muted-foreground">Not connected</p>
      </div>
    </div>

    <section class="my-8 flex min-h-64 flex-col items-center justify-center border-y border-border text-center">
      <Icon name="lucide:chart-column" class="mb-4 size-8 text-info" />
      <h2 class="font-display text-xl">No traffic data yet</h2>
      <p class="mt-2 max-w-md text-sm text-muted-foreground">
        Analytics integration is deferred. Traffic figures will appear when a provider is connected.
      </p>
    </section>

    <section>
      <h2 class="mb-5 font-display text-lg">Content insights</h2>
      <ConsoleDashboardDevStatsWidget />
    </section>
  </div>
</template>
