<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'
import { WIDGET_META } from '~/constants/console/widgets'
import type { WidgetConfig } from '~~/shared/types/console'

const { prefs, ready, setVisible, resize, reorder, reset } = useConsoleDashboard()

// `/console/overview?customize=true` (command palette) opens straight into edit mode
const editing = ref(queryFlag(useRoute().query.customize))
const library = ref(false)

// Dragging reorders the visible widgets; hidden ones keep their slots.
const visible = computed<WidgetConfig[]>({
  get: () => prefs.value?.widgets.filter((widget) => widget.visible) ?? [],
  set: (list) => {
    reorder(list.map((widget) => widget.id))
  },
})

const BARE = new Set(['welcome', 'stats'])
</script>

<template>
  <div>
    <ConsolePageHeader eyebrow="PERSONAL WORKSTATION" title="Overview">
      <template #actions>
        <Button variant="subtle" @click="library = true">
          <Icon name="lucide:plus" class="size-4" /> Widgets
        </Button>

        <Button v-if="editing" variant="subtle" @click="reset()">
          <Icon name="lucide:rotate-ccw" class="size-4" /> Reset layout
        </Button>

        <Button :variant="editing ? 'gold' : 'glass'" @click="editing = !editing">
          <Icon :name="editing ? 'lucide:check' : 'lucide:settings-2'" class="size-4" />
          {{ editing ? 'Done' : 'Customize' }}
        </Button>
      </template>
    </ConsolePageHeader>

    <div v-if="!ready" class="skeleton h-96" />

    <VueDraggable v-else v-model="visible" :disabled="!editing" handle=".widget-handle" :animation="180"
      ghost-class="opacity-40" class="grid grid-cols-1 items-stretch gap-4 md:grid-cols-6 xl:grid-cols-12">
      <ConsoleDashboardWidgetFrame v-for="widget in visible" :key="widget.id" :config="widget" :editing="editing"
        :bare="BARE.has(widget.id)" @hide="setVisible(widget.id, false)" @resize="(size) => resize(widget.id, size)">
        <ConsoleDashboardWelcomeWidget v-if="widget.id === 'welcome'" />
        <ConsoleDashboardStatsWidget v-else-if="widget.id === 'stats'" />
        <ConsoleDashboardQuickActionsWidget v-else-if="widget.id === 'quick-actions'" />
        <ConsoleDashboardActivityWidget v-else-if="widget.id === 'activity'" />
        <ConsoleDashboardDevStatsWidget v-else-if="widget.id === 'dev-stats'" />
        <ConsoleDashboardUpcomingWidget v-else-if="widget.id === 'upcoming'" />
        <ConsoleDashboardWorldClockWidget v-else-if="widget.id === 'world-clock'" />
        <ConsoleDashboardFocusTimerWidget v-else-if="widget.id === 'focus-timer'" />
        <ConsoleDashboardScratchpadWidget v-else-if="widget.id === 'notes'" />
        <ConsoleDashboardTerminalWidget v-else-if="widget.id === 'terminal'" />
        <ConsoleDashboardHeatmapWidget v-else-if="widget.id === 'heatmap'" />
        <ConsoleDashboardGithubWidget v-else-if="widget.id === 'github'" />
        <ConsoleDashboardPlaceholderWidget v-else :kind="widget.id === 'health' ? 'health' : 'deployment'" />
      </ConsoleDashboardWidgetFrame>
    </VueDraggable>

    <!-- Widget library -->
    <Dialog v-model:open="library">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>Widget library</DialogTitle>
          <DialogDescription class="sr-only">Show or hide dashboard widgets.</DialogDescription>
        </DialogHeader>

        <div class="grid max-h-[65vh] gap-2 overflow-y-auto sm:grid-cols-2">
          <Button v-for="widget in prefs?.widgets" :key="widget.id" :variant="widget.visible ? 'glass' : 'subtle'"
            class="h-14 justify-start" @click="setVisible(widget.id, !widget.visible)">
            <Icon :name="WIDGET_META[widget.id].icon" class="size-4 text-gold" />
            {{ WIDGET_META[widget.id].title }}
            <Icon :name="widget.visible ? 'lucide:check' : 'lucide:plus'" class="ml-auto size-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
