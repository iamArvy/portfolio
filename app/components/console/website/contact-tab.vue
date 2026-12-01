<script setup lang="ts">
import { useFieldArray } from 'vee-validate'
import type { SocialLink } from '~~/shared/types/console'

const { fields, push, remove } = useFieldArray<SocialLink>('contact.links')

const addLink = () =>
  push({ id: crypto.randomUUID(), label: '', url: '', value: '', description: '', icon: 'lucide:link' })
</script>

<template>
  <div class="space-y-6">
    <AppField name="contact.email" label="Email address" html-for="contact-email" required v-slot="{ componentField }">
      <Input id="contact-email" type="email" v-bind="componentField" />
    </AppField>

    <AppField name="contact.heading" label="Contact heading" html-for="contact-heading" v-slot="{ componentField }">
      <Input id="contact-heading" v-bind="componentField" />
    </AppField>

    <AppField name="contact.description" label="Contact description" html-for="contact-description"
      v-slot="{ componentField }">
      <Textarea id="contact-description" v-bind="componentField" rows="4" />
    </AppField>

    <ConsoleSection title="Social links">
      <div v-for="(field, index) in fields" :key="field.key" class="space-y-3 border-b border-border pb-4">
        <div class="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <AppField :name="`contact.links[${index}].label`" label="Label" required :html-for="`link-label-${index}`"
            v-slot="{ componentField }">
            <Input :id="`link-label-${index}`" v-bind="componentField" />
          </AppField>

          <AppField :name="`contact.links[${index}].url`" label="URL" required :html-for="`link-url-${index}`"
            v-slot="{ componentField }">
            <Input :id="`link-url-${index}`" v-bind="componentField" placeholder="https:// or mailto:" />
          </AppField>

          <Button type="button" class="self-end" variant="ghost" size="icon" aria-label="Remove social link"
            @click="remove(index)">
            <Icon name="lucide:x" class="size-4" />
          </Button>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <AppField :name="`contact.links[${index}].value`" label="Shown as" :html-for="`link-value-${index}`"
            v-slot="{ componentField }">
            <Input :id="`link-value-${index}`" v-bind="componentField" />
          </AppField>

          <AppField :name="`contact.links[${index}].description`" label="Description" :html-for="`link-desc-${index}`"
            v-slot="{ componentField }">
            <Input :id="`link-desc-${index}`" v-bind="componentField" />
          </AppField>

          <AppField :name="`contact.links[${index}].icon`" label="Icon (Iconify ID)" :html-for="`link-icon-${index}`"
            v-slot="{ componentField }">
            <Input :id="`link-icon-${index}`" v-bind="componentField" placeholder="lucide:mail" />
          </AppField>
        </div>
      </div>

      <Button type="button" variant="glass" @click="addLink">
        <Icon name="lucide:plus" class="size-4" /> Add link
      </Button>
    </ConsoleSection>
  </div>
</template>
