<script setup lang="ts">
import LoginForm from '@features/auth/ui/LoginForm.vue'
import { getSafeRedirectPath } from '@shared/lib/getSafeRedirectPath'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'auth',
})

usePageTitle('Вход')

const router = useRouter()
const route = useRoute()

function onSuccess() {
  router.push(getSafeRedirectPath(route.query.redirect))
}
</script>

<template>
  <div class="auth-page">
    <LoginForm @success="onSuccess" />
    <p class="auth-page__link text-muted text-sm">
      Нет аккаунта?
      <NuxtLink to="/register">
        Зарегистрироваться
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
