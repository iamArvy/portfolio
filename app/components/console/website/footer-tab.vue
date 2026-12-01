<script setup lang="ts">
import { useField, useFieldArray } from 'vee-validate'
import { Switch } from '~/components/ui/switch'

const { fields, push, remove } = useFieldArray<{ label: string; href: string }>('footer.navigation')
const { value: showSocialLinks } = useField<boolean>('footer.showSocialLinks')
</script>

<template>
  <div class="space-y-6">
    <AppField name="footer.description" label="Footer description" html-for="footer-description"
      v-slot="{ componentField }">
      <Textarea id="footer-description" v-bind="componentField" rows="3" />
    </AppField>

    <AppField name="footer.copyright" label="Copyright" html-for="footer-copyright" v-slot="{ componentField }">
      <Input id="footer-copyright" v-bind="componentField" />
    </AppField>

    <div class="flex items-center justify-between text-sm">
      Show social links
      <Switch v-model="showSocialLinks" aria-label="Show social links" />
    </div>

    <ConsoleSection title="Navigation">
      <div v-for="(field, index) in fields" :key="field.key" class="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
        <AppField :name="`footer.navigation[${index}].label`" label="Navigation label" required
          :html-for="`footer-label-${index}`" v-slot="{ componentField }">
          <Input :id="`footer-label-${index}`" v-bind="componentField" />
        </AppField>

        <AppField :name="`footer.navigation[${index}].href`" label="Destination" required
          :html-for="`footer-href-${index}`" v-slot="{ componentField }">
          <Input :id="`footer-href-${index}`" v-bind="componentField" />
        </AppField>

        <Button type="button" class="self-end" variant="ghost" size="icon" aria-label="Remove footer link"
          @click="remove(index)">
          <Icon name="lucide:x" class="size-4" />
        </Button>
      </div>

      <Button type="button" variant="glass" @click="push({ label: '', href: '' })">
        <Icon name="lucide:plus" class="size-4" /> Add navigation link
      </Button>
    </ConsoleSection>
  </div>
</template>
