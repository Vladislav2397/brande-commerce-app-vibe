<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiCard from '@shared/ui/UiCard.vue'

const emit = defineEmits<{
  success: []
}>()

const { register } = useAuth()
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const loading = ref(false)

async function onSubmit() {
  error.value = ''

  if (password.value !== confirmPassword.value) {
    error.value = 'Пароли не совпадают'
    return
  }

  if (password.value.length < 6) {
    error.value = 'Пароль должен быть не менее 6 символов'
    return
  }

  if (name.value.trim().length < 2) {
    error.value = 'Имя должно содержать минимум 2 символа'
    return
  }

  loading.value = true

  try {
    await register(name.value.trim(), email.value, password.value)
    emit('success')
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Ошибка регистрации'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <template #header>
      <h3>Регистрация</h3>
    </template>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <form @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="reg-name">Имя</UiLabel>
        <UiInput
          id="reg-name"
          v-model="name"
          type="text"
          placeholder="Иван"
          autocomplete="name"
          required
        />
      </div>

      <div class="form-group">
        <UiLabel html-for="reg-email">Email</UiLabel>
        <UiInput
          id="reg-email"
          v-model="email"
          type="email"
          placeholder="you@example.com"
          required
        />
      </div>

      <div class="form-group">
        <UiLabel html-for="reg-password">Пароль</UiLabel>
        <UiInput
          id="reg-password"
          v-model="password"
          type="password"
          placeholder="••••••••"
          required
        />
      </div>

      <div class="form-group">
        <UiLabel html-for="reg-confirm">Подтвердите пароль</UiLabel>
        <UiInput
          id="reg-confirm"
          v-model="confirmPassword"
          type="password"
          placeholder="••••••••"
          required
        />
      </div>

      <div class="form-actions">
        <UiButton type="submit" :loading="loading">
          Зарегистрироваться
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>
