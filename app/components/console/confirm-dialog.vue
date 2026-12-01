<script setup lang="ts">
// Needs shadcn-vue's alert-dialog (not in your project yet, see "Missing components").
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog'
import { buttonVariants } from '~/components/ui/button'

const open = defineModel<boolean>('open', { default: false })

withDefaults(
  defineProps<{
    title: string
    description?: string
    confirmLabel?: string
    destructive?: boolean
  }>(),
  { confirmLabel: 'Delete', destructive: true },
)

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <AlertDialog v-model:open="open">
    <AlertDialogContent class="border-border bg-popover">
      <AlertDialogHeader>
        <AlertDialogTitle class="font-display">{{ title }}</AlertDialogTitle>

        <AlertDialogDescription v-if="description || $slots.default" as-child>
          <div class="text-sm text-muted-foreground">
            <slot>{{ description }}</slot>
          </div>
        </AlertDialogDescription>
      </AlertDialogHeader>

      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>

        <!-- AlertDialogAction closes the dialog itself -->
        <AlertDialogAction :class="buttonVariants({ variant: destructive ? 'destructive' : 'gold' })"
          @click="emit('confirm')">
          {{ confirmLabel }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
