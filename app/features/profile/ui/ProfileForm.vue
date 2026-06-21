<script setup lang="ts">
import type { User } from '@shared/types'
import { updateProfile } from '@shared/api'
import { useAuth } from '@features/auth/model/useAuth'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  user: User
}>()

const { user: authUser } = useAuth()

const name = ref(props.user.name)
const error = ref('')
const success = ref('')
const loading = ref(false)

watch(
  () => props.user.name,
  (value) => {
    name.value = value
  },
)

async function onSubmit() {
  error.value = ''
  success.value = ''

  const trimmedName = name.value.trim()

  if (trimmedName.length < 2) {
    error.value = 'Имя должно содержать минимум 2 символа'
    return
  }

  if (trimmedName === props.user.name) {
    success.value = 'Изменений нет'
    return
  }

  loading.value = true

  try {
    const { user: updatedUser } = await updateProfile(trimmedName)
    authUser.value = updatedUser
    name.value = updatedUser.name
    success.value = 'Профиль обновлён'
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Не удалось обновить профиль'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <template #header>
      <h3>Личные данные</h3>
    </template>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <div v-if="success" class="alert alert--success">
      {{ success }}
    </div>

    <form @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="profile-name">Имя</UiLabel>
        <UiInput id="profile-name" v-model="name" required autocomplete="name" />
      </div>

      <div class="form-group">
        <UiLabel html-for="profile-email">Email</UiLabel>
        <UiInput
          id="profile-email"
          :model-value="user.email"
          type="email"
          disabled
        />
        <p class="profile-form__hint text-muted text-sm">
          Email изменить нельзя
        </p>
      </div>

      <div class="form-actions">
        <UiButton type="submit" :loading="loading">
          Сохранить
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>

<style scoped lang="scss">
.profile-form {
  &__hint {
    margin-top: 0.375rem;
  }
}
</style>
