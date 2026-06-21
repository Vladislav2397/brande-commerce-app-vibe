<script setup lang="ts">
import type { User } from '@shared/types'
import { formatUserDisplay } from '@shared/lib/formatUser'
import UiBadge from '@shared/ui/UiBadge.vue'

defineProps<{
  user: User
}>()

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<template>
  <tr>
    <td>
      <span class="user-row__name">{{ formatUserDisplay(user) }}</span>
      <span class="user-row__email text-muted text-sm">{{ user.email }}</span>
    </td>
    <td>
      <UiBadge :variant="user.role === 'admin' ? 'default' : 'secondary'">
        {{ user.role === 'admin' ? 'Админ' : 'Пользователь' }}
      </UiBadge>
    </td>
    <td class="text-muted">{{ formatDate(user.created_at) }}</td>
  </tr>
</template>

<style scoped lang="scss">
.user-row {
  &__name {
    display: block;
    font-weight: 500;
  }

  &__email {
    display: block;
    margin-top: 0.125rem;
  }
}
</style>
