<script setup lang="ts">
import { cn } from '~/lib/utils'
import { SIZE_CLASS, SIZE_LABEL, WIDGET_META } from '~/constants/console/widgets'
import type { WidgetConfig, WidgetSize } from '~~/shared/types/console'

const props = defineProps<{
  config: WidgetConfig
  editing: boolean
  /** No title bar (welcome and stats). */
  bare?: boolean
}>()

const emit = defineEmits<{ resize: [size: WidgetSize]; hide: [] }>()

const meta = computed(() => WIDGET_META[props.config.id])
</script>

<template>
  <!--
    The outer <section> is the draggable grid item (vue-draggable-plus moves it). v-motion animates
    the inner panel, so the entrance never fights with the drag transform.
  -->
  <section :aria-label="meta.title" :class="cn('min-w-0', SIZE_CLASS[config.size])">
    <div v-motion v-bind="fadeUp()"
      :class="cn('panel group/widget relative flex h-full min-h-0 min-w-0 flex-col', editing && 'ring-1 ring-dashed ring-gold/25')">
      <header v-if="!bare || editing"
        :class="cn('flex items-center gap-2 px-4 pt-3.5', bare && 'absolute inset-x-0 top-0 z-10')">
        <button v-if="editing" type="button" :aria-label="`Drag ${meta.title}`"
          class="widget-handle -ml-1 flex size-6 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-glass hover:text-foreground active:cursor-grabbing">
          <Icon name="lucide:grip-vertical" class="size-4" />
        </button>

        <template v-if="!bare">
          <Icon :name="meta.icon" class="size-3.5 text-gold" />
          <h2 class="label-mono flex-1 truncate">{{ meta.title }}</h2>
        </template>
        <span v-else class="flex-1" />

        <slot v-if="!editing" name="actions" />

        <div v-if="editing" class="flex items-center gap-0.5">
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button size="icon-sm" variant="ghost" class="size-7" :aria-label="`Resize ${meta.title}`">
                <Icon name="lucide:maximize-2" class="size-3.5" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" class="border-border bg-popover">
              <DropdownMenuLabel class="label-mono">Size</DropdownMenuLabel>

              <DropdownMenuRadioGroup :model-value="config.size"
                @update:model-value="(value) => emit('resize', value as WidgetSize)">
                <DropdownMenuRadioItem v-for="size in meta.sizes" :key="size" :value="size">
                  {{ SIZE_LABEL[size] }}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button size="icon-sm" variant="ghost" class="size-7" :aria-label="`Hide ${meta.title}`" @click="emit('hide')">
            <Icon name="lucide:eye-off" class="size-3.5" />
          </Button>
        </div>
      </header>

      <div :class="cn('min-h-0 flex-1', !bare && 'p-4 pt-3')">
        <slot />
      </div>
    </div>
  </section>
</template>
