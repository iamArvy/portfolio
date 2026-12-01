<script setup lang="ts">
import { AVAILABILITY_STATUSES } from '~~/shared/constants/console'
</script>

<template>
  <div class="space-y-6">
    <AppField name="availability.status" label="Work availability" html-for="availability-status" required
      v-slot="{ componentField }">
      <ConsoleSelect id="availability-status" v-bind="componentField" :options="AVAILABILITY_STATUSES" />
    </AppField>

    <AppField name="availability.headline" label="Headline" html-for="availability-headline"
      v-slot="{ componentField }">
      <Input id="availability-headline" v-bind="componentField" />
    </AppField>

    <AppField name="availability.message" label="Message" html-for="availability-message" v-slot="{ componentField }">
      <Textarea id="availability-message" v-bind="componentField" rows="4" />
    </AppField>

    <AppField name="availability.workTypes" label="Work types (comma separated)" v-slot="{ componentField }">
      <ConsoleTagsInput v-bind="componentField" />
    </AppField>

    <AppField name="availability.ctaLabel" label="Button label" html-for="availability-cta-label"
      v-slot="{ componentField }">
      <Input id="availability-cta-label" v-bind="componentField" />
    </AppField>

    <AppField name="availability.ctaHref" label="Button destination" html-for="availability-cta-href"
      v-slot="{ componentField }">
      <Input id="availability-cta-href" v-bind="componentField" />
    </AppField>
  </div>
</template>
