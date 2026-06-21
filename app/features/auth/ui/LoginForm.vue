<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiCard from '@shared/ui/UiCard.vue'

const emit = defineEmits<{
  success: []
}>()

const { login } = useAuth()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function onSubmit() {
  error.value = ''
  loading.value = true

  try {
    await login(email.value, password.value)
    emit('success')
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Ошибка входа'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <template #header>
      <h3>Вход в аккаунт</h3>
    </template>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <form @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="login-email">Email</UiLabel>
        <UiInput
          id="login-email"
          v-model="email"
          type="email"
          placeholder="you@example.com"
          required
        />
      </div>

      <div class="form-group">
        <UiLabel html-for="login-password">Пароль</UiLabel>
        <UiInput
          id="login-password"
          v-model="password"
          type="password"
          placeholder="••••••••"
          required
        />
      </div>

      <div class="form-actions">
        <UiButton type="submit" :loading="loading">
          Войти
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>
