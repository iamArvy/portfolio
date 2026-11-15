<script setup lang="ts">
import placeholder from "@/assets/images/placeholder.png";

const { data } = await useAsyncData("featured-projects", () =>
  queryCollection("projects").order("rating", "DESC").limit(3).all(),
);

const featuredProjects = computed(() => data.value ?? [])
const activeProjectIndex = ref<number>(0);
const activeProject = computed(() => featuredProjects.value[activeProjectIndex.value])

const previousProject = () => {
  activeProjectIndex.value =
    (activeProjectIndex.value - 1 + featuredProjects.value.length) %
    featuredProjects.value.length
}

const nextProject = () => {
  activeProjectIndex.value =
    (activeProjectIndex.value + 1) % featuredProjects.value.length
}
</script>
<template>
  <section class="container-px mx-auto max-w-7xl py-32">
    <SectionHeader eyebrow="Selected work" title="Projects shipped with intention">
      <NuxtLink to="/projects" v-motion-slide-visible-once-bottom :delay="200"
        class="inline-flex items-center gap-2 rounded-full glass px-5 py-2.5 text-sm font-semibold text-foreground hover:border-gold/40 hover:text-gold">
        All projects
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </NuxtLink>
    </SectionHeader>

    <div v-if="activeProject" class="mt-14">
      <div class="grid overflow-hidden rounded-2xl glass-strong md:grid-cols-[1.15fr_0.85fr]">
        <!-- Project Preview -->
        <div class="relative min-h-64 overflow-hidden md:min-h-100">
          <NuxtImg :placeholder="placeholder" :key="activeProject.slug" v-motion :initial="{ opacity: 0, scale: 1.03 }"
            :enter="{ opacity: 1, scale: 1 }" :src="activeProject.cover" :alt="`${activeProject.title} project preview`"
            class="absolute inset-0 h-full w-full object-cover" />

          <div class="absolute inset-0 bg-linear-to-t from-background/75 via-transparent to-transparent"></div>

          <div class="absolute bottom-5 left-5 font-mono text-xs uppercase text-foreground/80">
            Selected work /
            {{ String(activeProjectIndex + 1).padStart(2, '0') }}
          </div>
        </div>

        <!-- Project Details -->
        <div class="flex flex-col justify-between p-6 sm:p-9">
          <div :key="activeProject.slug" v-motion :initial="{ opacity: 0, y: 10 }" :enter="{ opacity: 1, y: 0 }">
            <div class="font-mono text-xs uppercase text-gold">
              {{ activeProject.type }} / Case study
            </div>

            <h3 class="mt-5 font-display text-2xl font-semibold text-foreground sm:text-3xl">
              {{ activeProject.title }}
            </h3>

            <p class="mt-4 text-sm leading-relaxed text-muted-foreground">
              {{ activeProject.description }}
            </p>

            <div class="mt-5 flex flex-wrap gap-2">
              <span v-for="technology in activeProject.stack.slice(0, 4)" :key="technology"
                class="rounded-full border border-glass-border px-3 py-1 text-xs text-foreground/80">
                {{ technology }}
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-8 flex flex-wrap items-center justify-between gap-4">
            <Button as-child
              class="rounded-full bg-linear-to-br from-gold to-gold-soft text-primary-foreground hover:opacity-90">
              <NuxtLink :to="`/projects/${activeProject.slug}`">
                Open case study
                <ArrowUpRight aria-hidden="true" />
              </NuxtLink>
            </Button>

            <div class="flex items-center gap-2">
              <Button type="button" variant="outline" size="icon" aria-label="Previous featured project"
                @click="previousProject" class="rounded-full border-glass-border bg-glass">
                <Icon name="lucide:arrow-left" aria-hidden="true" />
              </Button>

              <Button type="button" variant="outline" size="icon" aria-label="Next featured project"
                @click="nextProject" class="rounded-full border-glass-border bg-glass">
                <Icon name="lucide:arrow-right" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Project Selector -->
      <div class="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose a featured project">
        <Button v-for="(project, index) in featuredProjects" :key="project.slug" type="button"
          :variant="activeProject.slug === project.slug ? 'secondary' : 'ghost'" size="sm"
          :aria-pressed="activeProject.slug === project.slug" @click="activeProjectIndex = index" :class="[
            'rounded-full',
            activeProject.slug === project.slug
              ? 'bg-gold text-primary-foreground hover:bg-gold/90'
              : 'text-muted-foreground hover:text-foreground'
          ]">
          <span class="font-mono text-[10px] opacity-70">
            {{ String(index + 1).padStart(2, '0') }}
          </span>
          {{ project.title }}
        </Button>
      </div>
    </div>
  </section>
</template>
