<script setup lang="ts">
const api = useConsoleApi()
const { data: settings } = useConsoleSettings()

const lines = ref<string[]>(['arvy@console ~', 'Ready.'])
const command = ref('')

async function run() {
  const input = command.value.trim()
  command.value = ''
  if (!input) return

  const result = await runTerminalCommand(input, {
    owner: settings.value?.profile.fullName ?? 'Oluwaseyi Oke',
    stats: () => api.stats.overview(),
  })

  if (result.clear) {
    lines.value = []
    return
  }

  lines.value = [...lines.value.slice(-30), `$ ${input}`, result.output ?? '']
}
</script>

<template>
  <div class="font-mono text-xs">
    <div class="h-40 overflow-y-auto whitespace-pre-wrap text-muted-foreground">
      <p v-for="(line, index) in lines" :key="index" class="mb-2">{{ line }}</p>
    </div>

    <form class="mt-3 flex items-center gap-2 border-t border-border pt-2" @submit.prevent="run">
      <span class="text-gold">$</span>
      <Input v-model="command" aria-label="Terminal command" autocomplete="off"
        class="border-0 bg-transparent font-mono" />
    </form>
  </div>
</template>
