<script setup lang="ts">
import type { Project } from '~/interfaces';


interface Props {
  projects: Project[];
}

const props = defineProps<Props>()
const selectedIndex = ref<number>(0);
const selected = computed(() => props.projects[selectedIndex.value]);


const moveSelection = (direction: -1 | 1) => {
  selectedIndex.value = (selectedIndex.value + direction + props.projects.length) % props.projects.length;
};

const select = (index: number) => selectedIndex.value = index;

</script>
<template>
  <div class="space-y-5" v-if="selected">
    <motion.div layout class="grid overflow-hidden rounded-2xl glass-strong md:grid-cols-[0.8fr_1.2fr]">
      <div class="flex flex-col justify-between p-6 sm:p-9">
        <div>
          <div class="flex items-center gap-2 text-xs font-medium uppercase text-gold">
            <span class="h-1.5 w-1.5 rounded-full bg-gold" />
            {{ selected.type }} <span aria-hidden="true">/</span> {{ String(selectedIndex + 1).padStart(2, "0") }}
          </div>
          <motion.h2 key={selected.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            class="mt-5 font-display text-3xl font-semibold text-foreground sm:text-4xl">
            {{ selected.title }}
          </motion.h2>
          <p class="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">{selected.shortDescription}</p>
          <div class="mt-5 flex flex-wrap gap-2">
            {selected.stack.slice(0, 4).map((item) => (
            <span key={item}
              class="rounded-full border border-glass-border px-3 py-1 text-xs text-foreground/80">{item}</span>
            ))}
          </div>
        </div>
        <div class="mt-8 flex items-center justify-between gap-3">
          <Button asChild
            class="rounded-full bg-linear-to-br from-gold to-gold-soft px-5 text-primary-foreground hover:opacity-90">
            <Link to="/projects/$slug" params={{ slug: selected.slug }}>Explore project
            <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <div class="flex items-center gap-2">
            <Button type="button" variant="outline" size="icon" class="rounded-full" aria-label="Previous project"
              @click="moveSelection(-1)">
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon" class="rounded-full" aria-label="Next project"
              @click="moveSelection(1)">
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
      <motion.div key={`image-${selected.slug}`} initial={{ opacity: 0.6, scale: 1.02 }} animate={{ opacity: 1, scale: 1
        }} class="relative min-h-64 overflow-hidden md:min-h-[25rem]">
        <img src={selected.cover} alt={`${selected.title} preview`}
          class="absolute inset-0 h-full w-full object-cover" />
        <div class="absolute inset-0 bg-linear-to-t from-background/80 via-transparent to-background/10" />
        <span class="absolute bottom-5 left-5 text-xs font-medium uppercase text-foreground/80">Selected work ·
          {selected.type}</span>
      </motion.div>
    </motion.div>
    <div aria-label="Select a project" class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <Button v-for="(project, index) in projects" :key="project.slug" type="button" variant="ghost"
        :aria-pressed="project.slug === selected.slug" @click="select(index)" :class="`${project.slug ===
          selected.slug ? 'border-gold/50 bg-glass' : 'border-glass-border text-muted-foreground'}`"
        class="h-auto min-h-16 justify-start gap-3 rounded-lg border px-3 py-2 text-left">
        <img src={project.cover} alt="" class="h-11 w-14 shrink-0 rounded-md object-cover" />
        <span class="min-w-0 flex-1 truncate text-sm">{{ String(index + 1).padStart(2, "0") }} —
          {{ project.title }}</span>
      </Button>
    </div>
  </div>
</template>