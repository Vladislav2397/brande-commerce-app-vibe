<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import { useAdminNewOrdersBadge } from '@features/admin-order/model/useAdminNewOrdersBadge'
import UiButton from '@shared/ui/UiButton.vue'
import UiBadge from '@shared/ui/UiBadge.vue'

const route = useRoute()
const router = useRouter()
const { logout } = useAuth()
const { count: newOrdersCount } = useAdminNewOrdersBadge()

const links = [
  { to: '/admin', label: 'Дашборд', exact: true },
  { to: '/admin/products', label: 'Товары' },
  { to: '/admin/categories', label: 'Категории' },
  { to: '/admin/orders', label: 'Заказы' },
  { to: '/admin/users', label: 'Пользователи' },
]

function isLinkActive(link: { to: string; exact?: boolean }) {
  if (link.exact) {
    return route.path === link.to
  }

  return route.path.startsWith(link.to)
}

async function handleLogout() {
  await logout()
  router.push('/login')
}
</script>

<template>
  <aside class="admin-sidebar">
    <div class="admin-sidebar__header">
      <NuxtLink to="/admin" class="admin-sidebar__title">
        Админ-панель
      </NuxtLink>
    </div>

    <nav class="admin-sidebar__nav">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="admin-sidebar__link"
        :class="{ 'admin-sidebar__link--active': isLinkActive(link) }"
      >
        <span class="admin-sidebar__link-label">{{ link.label }}</span>
        <UiBadge
          v-if="link.to === '/admin/orders' && newOrdersCount > 0"
          variant="destructive"
          class="admin-sidebar__badge"
        >
          {{ newOrdersCount }}
        </UiBadge>
      </NuxtLink>
    </nav>

    <div class="admin-sidebar__footer">
      <NuxtLink to="/" class="admin-sidebar__back">
        ← На витрину
      </NuxtLink>
      <UiButton variant="outline" size="sm" @click="handleLogout">
        Выйти
      </UiButton>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.admin-sidebar {
  position: sticky;
  top: 0;
  width: 240px;
  height: 100vh;
  max-height: 100vh;
  flex-shrink: 0;
  border-right: 1px solid var(--border);
  background-color: var(--muted);
  display: flex;
  flex-direction: column;
  padding: 1.5rem 0;
  overflow-y: auto;

  &__header {
    padding: 0 1.5rem 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  &__title {
    font-size: 1.125rem;
    font-weight: 700;
  }

  &__nav {
    flex: 1;
    padding: 1rem 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  &__link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius);
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--muted-foreground);
    transition: background-color 0.15s, color 0.15s;

    &:hover {
      background-color: var(--accent);
      color: var(--foreground);
    }

    &--active {
      background-color: var(--background);
      color: var(--foreground);
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
    }
  }

  &__link-label {
    min-width: 0;
  }

  &__badge {
    flex-shrink: 0;
    min-width: 1.25rem;
    justify-content: center;
    padding-inline: 0.375rem;
  }

  &__footer {
    padding: 1rem 1.5rem;
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  &__back {
    font-size: 0.875rem;
    color: var(--muted-foreground);

    &:hover {
      color: var(--foreground);
    }
  }
}
</style>
