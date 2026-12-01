<script setup lang="ts">
import { useField } from 'vee-validate'
import { Switch } from '~/components/ui/switch'

const { value: allowIndexing } = useField<boolean>('seo.allowIndexing')
</script>

<template>
  <div class="space-y-6">
    <AppField name="seo.defaultTitle" label="Default page title" html-for="seo-title" v-slot="{ componentField }">
      <Input id="seo-title" v-bind="componentField" />
    </AppField>

    <AppField name="seo.titleTemplate" label="Title template" html-for="seo-template" hint="Use %s for the page title"
      v-slot="{ componentField }">
      <Input id="seo-template" v-bind="componentField" />
    </AppField>

    <AppField name="seo.metaDescription" label="Meta description" html-for="seo-description"
      v-slot="{ componentField }">
      <Textarea id="seo-description" v-bind="componentField" rows="4" />
    </AppField>

    <AppField name="seo.canonicalUrl" label="Canonical URL" html-for="seo-canonical" v-slot="{ componentField }">
      <Input id="seo-canonical" type="url" v-bind="componentField" placeholder="https://" />
    </AppField>

    <AppField name="seo.twitterHandle" label="Twitter handle" html-for="seo-twitter" v-slot="{ componentField }">
      <Input id="seo-twitter" v-bind="componentField" placeholder="@handle" />
    </AppField>

    <AppField name="seo.ogImageUrl" label="Social cover" v-slot="{ componentField }">
      <ConsoleImageField v-bind="componentField" />
    </AppField>

    <div class="flex items-center justify-between text-sm">
      Allow search indexing
      <Switch v-model="allowIndexing" aria-label="Allow search indexing" />
    </div>
  </div>
</template>
