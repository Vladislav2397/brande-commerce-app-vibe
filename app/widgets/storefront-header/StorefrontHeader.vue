<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import { useCart } from '@features/cart/model/useCart'
import { useFavorites } from '@features/favorites/model/useFavorites'
import { formatUserDisplay } from '@shared/lib/formatUser'
import UiButton from '@shared/ui/UiButton.vue'
import UiBadge from '@shared/ui/UiBadge.vue'

const config = useRuntimeConfig()
const { user, isAuthenticated, isAdmin, logout } = useAuth()
const { itemCount } = useCart()
const { count: favoritesCount } = useFavorites()
const router = useRouter()

async function handleLogout() {
  await logout()
  router.push('/')
}
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <NuxtLink to="/" class="header__logo">
        {{ config.public.appName }}
      </NuxtLink>

      <nav class="header__nav">
        <NuxtLink to="/" class="header__link">
          Каталог
        </NuxtLink>
        <NuxtLink to="/cart" class="header__link header__cart">
          Корзина
          <UiBadge v-if="itemCount > 0" variant="default">
            {{ itemCount }}
          </UiBadge>
        </NuxtLink>

        <template v-if="isAuthenticated">
          <NuxtLink to="/favorites" class="header__link header__favorites">
            Избранное
            <UiBadge v-if="favoritesCount > 0" variant="default">
              {{ favoritesCount }}
            </UiBadge>
          </NuxtLink>
          <NuxtLink to="/orders" class="header__link">
            Мои заказы
          </NuxtLink>
          <NuxtLink v-if="isAdmin" to="/admin" class="header__link">
            Админка
          </NuxtLink>
          <span class="header__user text-muted text-sm">{{ user ? formatUserDisplay(user) : '' }}</span>
          <UiButton variant="ghost" size="sm" @click="handleLogout">
            Выйти
          </UiButton>
        </template>
        <template v-else>
          <NuxtLink to="/login">
            <UiButton variant="outline" size="sm">
              Войти
            </UiButton>
          </NuxtLink>
        </template>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.header {
  border-bottom: 1px solid var(--border);
  background-color: var(--background);
  position: sticky;
  top: 0;
  z-index: 50;

  &__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 4rem;
  }

  &__logo {
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: -0.025em;
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  &__link {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--muted-foreground);
    transition: color 0.15s;

    &:hover,
    &.router-link-active {
      color: var(--foreground);
    }
  }

  &__cart,
  &__favorites {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }

  &__user {
    display: none;

    @media (min-width: 768px) {
      display: inline;
    }
  }
}
</style>
