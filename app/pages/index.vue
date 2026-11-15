<script setup lang="ts">
// useSeoMeta({
//   title: 'Your Name | Software Engineer',
//   description: 'Building web applications and backend systems.',
// })

defineOgImage('NuxtSeo.takumi', {
  title: 'Your Name',
  description: 'Software Engineer | Backend Developer',
  colorMode: 'dark',
})
</script>
<template>
  <main class="overflow-hidden">
    <HomeHero />
    <HomeStacks />
    <HomeProjectsV2 />
    <!-- <HomeBlogs /> -->
    <HomeContact />
  </main>
</template>
