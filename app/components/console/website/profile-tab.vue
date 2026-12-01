<script setup lang="ts">
import { useFormContext } from 'vee-validate'

const { setFieldValue } = useFormContext()
const resumePicker = ref(false)
</script>

<template>
  <div class="space-y-6">
    <ConsoleSection title="Personal profile">
      <AppField name="profile.fullName" label="Full name" html-for="profile-name" required v-slot="{ componentField }">
        <Input id="profile-name" v-bind="componentField" />
      </AppField>

      <AppField name="profile.title" label="Professional title" html-for="profile-title" v-slot="{ componentField }">
        <Input id="profile-title" v-bind="componentField" />
      </AppField>

      <AppField name="profile.intro" label="Introduction" html-for="profile-intro" v-slot="{ componentField }">
        <Textarea id="profile-intro" v-bind="componentField" rows="4" />
      </AppField>

      <AppField name="profile.bio" label="Biography" html-for="profile-bio" v-slot="{ componentField }">
        <Textarea id="profile-bio" v-bind="componentField" rows="4" />
      </AppField>

      <AppField name="profile.summary" label="Summary" html-for="profile-summary" v-slot="{ componentField }">
        <Textarea id="profile-summary" v-bind="componentField" rows="4" />
      </AppField>
    </ConsoleSection>

    <div class="max-w-xs">
      <AppField name="profile.photoUrl" label="Profile photo" v-slot="{ componentField }">
        <ConsoleImageField aspect="aspect-square" v-bind="componentField" />
      </AppField>
    </div>

    <AppField name="profile.resumeUrl" label="Resume URL" html-for="profile-resume" v-slot="{ componentField }">
      <Input id="profile-resume" v-bind="componentField" placeholder="/media/uploads/… or https://" />
    </AppField>

    <Button type="button" variant="glass" @click="resumePicker = true">Choose resume file</Button>

    <ConsoleImagePickerDialog v-model:open="resumePicker" accept="document" title="Choose resume"
      @select="(url) => setFieldValue('profile.resumeUrl', url)" />
  </div>
</template>
