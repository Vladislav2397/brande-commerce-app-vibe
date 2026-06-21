<script setup lang="ts">
import RegisterForm from '@features/auth/ui/RegisterForm.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'auth',
})

usePageTitle('Регистрация')

const router = useRouter()

function onSuccess() {
  router.push('/')
}
</script>

<template>
  <div class="auth-page">
    <RegisterForm @success="onSuccess" />
    <p class="auth-page__link text-muted text-sm">
      Уже есть аккаунт?
      <NuxtLink to="/login">
        Войти
      </NuxtLink>
    </p>
  </div>
</template>

<style scoped lang="scss">
.auth-page {
  width: 100%;
  max-width: 400px;

  &__link {
    text-align: center;
    margin-top: 1.5rem;

    a {
      color: var(--foreground);
      font-weight: 500;
      text-decoration: underline;
    }
  }
}
</style>
