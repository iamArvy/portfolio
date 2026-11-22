<template>
  <div>
    <VeeField v-slot="slotProps" :name="name">
      <UiField>
        <Label v-if="label" :for="htmlFor" class="justify-between">
          <div class="flex items-center gap-2">
            {{ label }}
            <span v-if="slotProps.meta.required || required" class="text-destructive">*</span>
            <span v-else class="text-xs font-normal text-muted-foreground">(optional)</span>
          </div>
          <slot name="label" />
        </Label>

        <slot v-bind="slotProps" />

        <FieldError v-if="slotProps.errorMessage" class="text-xs text-destructive">{{ slotProps.errorMessage }}
        </FieldError>
        <FieldDescription v-else-if="hint" class="text-xs text-muted-foreground">{{ hint }}</FieldDescription>
      </UiField>
    </VeeField>
  </div>
</template>

<script setup lang="ts">
import { Field as VeeField } from 'vee-validate'
import { Field as UiField } from '~/components/ui/field';

defineProps<{
  label?: string
  htmlFor?: string
  hint?: string
  name: string
  required?: boolean
}>()
</script>