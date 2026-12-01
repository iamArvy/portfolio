<script setup lang="ts">
import { useField, useFieldArray } from 'vee-validate'
import { Switch } from '~/components/ui/switch'
import type { HomepageSection } from '~~/shared/types/console'

const { fields, swap, update } = useFieldArray<HomepageSection>('homepage.sections')
const { value: featured, setValue: setFeatured } = useField<string[]>('homepage.featuredProjectIds')
const { data: projects } = useConsoleProjects({ pageSize: 1000 })

const CTAS = ['primaryCta', 'secondaryCta'] as const

const toggleFeatured = (id: string) =>
  setFeatured(featured.value.includes(id) ? featured.value.filter((item) => item !== id) : [...featured.value, id])
</script>

<template>
  <div class="space-y-6">
    <ConsoleSection title="Homepage heading">
      <AppField name="homepage.heroHeading" label="Heading" html-for="home-heading" v-slot="{ componentField }">
        <Input id="home-heading" v-bind="componentField" />
      </AppField>

      <AppField name="homepage.heroDescription" label="Description" html-for="home-description"
        v-slot="{ componentField }">
        <Textarea id="home-description" v-bind="componentField" rows="4" />
      </AppField>

      <div v-for="key in CTAS" :key="key" class="grid gap-4 sm:grid-cols-2">
        <AppField :name="`homepage.${key}.label`" :label="`${key === 'primaryCta' ? 'Primary' : 'Secondary'} button label`"
          :html-for="`home-${key}-label`" v-slot="{ componentField }">
          <Input :id="`home-${key}-label`" v-bind="componentField" />
        </AppField>

        <AppField :name="`homepage.${key}.href`" label="Destination" :html-for="`home-${key}-href`"
          v-slot="{ componentField }">
          <Input :id="`home-${key}-href`" v-bind="componentField" />
        </AppField>
      </div>
    </ConsoleSection>

    <ConsoleSection title="Homepage sections">
      <div v-for="(field, index) in fields" :key="field.key" class="flex items-center gap-3 border-b border-border pb-3">
        <span class="flex-1 text-sm">{{ field.value.label }}</span>

        <Switch :aria-label="`Show ${field.value.label}`" :model-value="field.value.visible"
          @update:model-value="(visible: boolean) => update(index, { ...field.value, visible })" />

        <Button v-for="direction in [-1, 1]" :key="direction" type="button" size="icon-sm" variant="ghost"
          :disabled="index + direction < 0 || index + direction >= fields.length"
          :aria-label="`Move ${field.value.label} ${direction < 0 ? 'up' : 'down'}`"
          @click="swap(index, index + direction)">
          <Icon :name="direction < 0 ? 'lucide:arrow-up' : 'lucide:arrow-down'" class="size-4" />
        </Button>
      </div>
    </ConsoleSection>

    <ConsoleSection title="Featured projects">
      <div class="flex flex-wrap gap-2">
        <Button v-for="project in projects?.items" :key="project.id" type="button"
          :variant="featured.includes(project.id) ? 'gold' : 'subtle'" @click="toggleFeatured(project.id)">
          {{ project.title }}
        </Button>
      </div>

      <p class="text-xs text-muted-foreground">
        The homepage shows these first. With none selected, it shows your first published projects.
      </p>
    </ConsoleSection>
  </div>
</template>
