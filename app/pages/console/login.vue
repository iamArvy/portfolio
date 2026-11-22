<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod'

definePageMeta({
  layout: 'auth'
})

const schema = z.object({
  password: z.string().min(1, 'Password is required')
})

const {
  handleSubmit,
  isSubmitting,
  meta
} = useForm({
  validationSchema: toTypedSchema(schema),
});

const { error: toastError, success } = useToast()

const router = useRouter()
const { fetch: refreshSession } = useUserSession()

const submit = handleSubmit(
  async ({ password }) => {
    try {
      await $fetch("/api/admin/auth/login", {
        method: 'POST',
        body: {
          password,
        }
      })
      success('Login Successful');
      await refreshSession()
      await router.push('/console');
    } catch (error) {
      toastError(handleError(error))
    }
  },
);


const loading = computed(() => isSubmitting.value)

const { passwordButton, toggleHidePassword } = usePasswordButton()

</script>
<template>
  <form @submit="submit">
    <FieldGroup>
      <FieldSet>
        <FieldGroup>
          <AppField label="Console Password" html-for="login-password-field" name="password">
            <template v-slot="{ componentField }">
              <InputGroup>
                <InputGroupInput id="login-password-field" placeholder="Enter Password" :type="passwordButton.type"
                  v-bind="componentField" required />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton :aria-label="passwordButton.label" :title="passwordButton.label" type="button"
                    size="icon-xs" @click="toggleHidePassword">
                    <Icon :name="passwordButton.icon" />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </template>
          </AppField>
          <Button :disabled="loading || !meta.valid" size="lg">
            <Spinner v-if="isSubmitting" />
            Continue
          </Button>
        </FieldGroup>
      </FieldSet>
    </FieldGroup>
  </form>
</template>