<script setup lang="ts">
import type { User } from '@shared/types'
import { useAuth } from '@features/auth/model/useAuth'
import { formatUserDisplay } from '@shared/lib/formatUser'
import UiButton from '@shared/ui/UiButton.vue'
import UiCard from '@shared/ui/UiCard.vue'

defineProps<{
  user: User
  ordersCount: number
  favoritesCount: number
}>()

const router = useRouter()
const { logout } = useAuth()
const loggingOut = ref(false)

async function handleLogout() {
  loggingOut.value = true

  try {
    await logout()
    router.push('/')
  } finally {
    loggingOut.value = false
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<template>
  <UiCard class="profile-summary">
    <template #header>
      <h3>Профиль</h3>
    </template>

    <div class="profile-summary__avatar">
      {{ formatUserDisplay(user).charAt(0).toUpperCase() }}
    </div>

    <p class="profile-summary__name">
      {{ formatUserDisplay(user) }}
    </p>
    <p class="profile-summary__email text-muted text-sm">
      {{ user.email }}
    </p>

    <dl class="profile-summary__meta">
      <div class="profile-summary__row">
        <dt class="text-muted">На сайте с</dt>
        <dd>{{ formatDate(user.created_at) }}</dd>
      </div>
      <div class="profile-summary__row">
        <dt class="text-muted">Заказов</dt>
        <dd>{{ ordersCount }}</dd>
      </div>
      <div class="profile-summary__row">
        <dt class="text-muted">В избранном</dt>
        <dd>{{ favoritesCount }}</dd>
      </div>
    </dl>

    <div class="profile-summary__links">
      <NuxtLink to="/orders" class="profile-summary__link">
        Мои заказы
      </NuxtLink>
      <NuxtLink to="/favorites" class="profile-summary__link">
        Избранное
      </NuxtLink>
    </div>

    <UiButton
      variant="outline"
      size="sm"
      class="profile-summary__logout"
      :loading="loggingOut"
      @click="handleLogout"
    >
      Выйти
    </UiButton>
  </UiCard>
</template>

<style scoped lang="scss">
.profile-summary {
  &__avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 4rem;
    height: 4rem;
    border-radius: 999px;
    background-color: var(--primary);
    color: var(--primary-foreground);
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
  }

  &__name {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
  }

  &__email {
    margin-bottom: 1.25rem;
  }

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    font-size: 0.875rem;

    dt {
      margin: 0;
    }

    dd {
      margin: 0;
      font-weight: 600;
    }
  }

  &__links {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border);
  }

  &__link {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--foreground);

    &:hover {
      color: var(--primary);
    }
  }

  &__logout {
    width: 100%;
    margin-top: 1rem;
  }
}
</style>
