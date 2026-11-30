<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod'

definePageMeta({
  layout: false,
})

const route = useRoute()

useHead({
  title: 'Sign in · Arvy Console',
  meta: [
    {
      name: 'description',
      content: 'Unlock the Arvy Console with your administrator password.',
    },
    {
      property: 'og:title',
      content: 'Sign in · Arvy Console',
    },
    {
      property: 'og:description',
      content: 'Unlock the Arvy Console with your administrator password.',
    },
    {
      property: 'og:type',
      content: 'website',
    },
    {
      name: 'twitter:card',
      content: 'summary',
    },
  ],
})


const error = ref<string | null>(null)
const hello = ref('Welcome back')

const inputRef = ref<HTMLInputElement | null>(null)

const redirectTo = computed(() => safeRedirect(route.query.redirect))

const { loggedIn } = useUserSession()

onMounted(async () => {
  hello.value = greeting(new Date())

  inputRef.value?.focus()

  try {
    // const status = await $fetch<{ authenticated: boolean }>(
    //   '/api/auth/status',
    // )

    // if (loggedIn) {
    //   await navigateTo(redirectTo.value, { replace: true })
    // }
  } catch {
    // Treat an unavailable status endpoint as unauthenticated.
  }
})


const schema = z.object({
  password: z.string().min(1, 'Password is required')
})

const {
  handleSubmit,
  isSubmitting,
  meta,
  defineField
} = useForm({
  validationSchema: toTypedSchema(schema),
});

const password = defineField("password")

const router = useRouter()
const { fetch: refreshSession } = useUserSession()

const onSubmit = handleSubmit(
  async ({ password }) => {
    try {
      await $fetch("/api/admin/auth/login", {
        method: 'POST',
        body: {
          password,
        }
      })
      await refreshSession()
      await navigateTo(redirectTo.value, { replace: true })
      // await router.push('/console');
    } catch (e) {
      error.value = handleError(error)
    }
  },
);

const { passwordButton, toggleHidePassword } = usePasswordButton()

</script>

<template>
  <main class="relative flex min-h-screen items-center justify-center overflow-hidden bg-hero px-4">
    <div class="grid-bg pointer-events-none absolute inset-0 opacity-60" />

    <div
      class="pointer-events-none absolute left-[12%] top-[18%] size-72 animate-float rounded-full bg-gold/10 blur-3xl" />

    <div
      class="pointer-events-none absolute bottom-[10%] right-[14%] size-96 animate-float rounded-full bg-info/10 blur-3xl [animation-delay:-4s]" />

    <div class="relative w-full max-w-sm animate-fade-up">
      <div class="mb-8 flex flex-col items-center text-center">
        <div class="relative mb-6">
          <div class="absolute inset-0 -m-4 rounded-full border border-dashed border-gold/30" />

          <div class="absolute inset-0 -m-8 rounded-full border border-gold/10" />

          <ConsoleLogoMark class="size-14 text-lg" />
        </div>

        <p class="label-mono">
          arvy console · private
        </p>

        <h1 class="mt-3 font-display text-3xl font-semibold">
          <span class="text-gradient">{{ hello }},</span>
          <span class="text-gold-gradient"> Oluwaseyi</span>
        </h1>

        <p class="mt-2 text-sm text-muted-foreground">
          Enter your password to open your workstation.
        </p>
      </div>

      <form class="glass rounded-2xl p-5 shadow-elevated" novalidate @submit.prevent="onSubmit">
        <label for="password" class="label-mono">
          Password
        </label>

        <div class="relative mt-2">
          <Icon name="lucide:lock"
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input id="password" ref="inputRef" :type="passwordButton.type" autocomplete="console-password"
            :aria-invalid="!!error" :aria-describedby="error ? 'login-error' : undefined" placeholder="••••••••••••"
            class="h-11 w-full rounded-lg border border-input bg-background/60 pl-10 pr-11 font-mono text-sm tracking-wider text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-gold/50 focus:ring-2 focus:ring-gold/20 aria-[invalid=true]:border-destructive/60"
            v-bind="password" />

          <button type="button"
            class="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
            :aria-label="passwordButton.label" @click="toggleHidePassword">
            <Icon :name="passwordButton.icon" class="size-4" />
          </button>
        </div>

        <div class="min-h-6 pt-2" aria-live="polite">
          <p v-if="error" id="login-error" class="animate-fade-up text-xs text-destructive">
            {{ error }}
          </p>

          <p v-if="isSubmitting" class="font-mono text-xs text-gold">
            &gt; verifying credentials<span class="animate-blink">_</span>
          </p>
        </div>

        <Button type="submit" variant="gold" class="mt-1 h-11 w-full rounded-lg" :disabled="!password || isSubmitting">
          <Spinner v-if="isSubmitting" />
          <Icon name="lucide:arrow-right" v-else />

          {{ isSubmitting ? 'Unlocking' : 'Unlock console' }}
        </Button>
      </form>

      <p class="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">
        encrypted session · auto-expires in 12h
      </p>
    </div>
  </main>
</template>