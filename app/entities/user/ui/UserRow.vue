<script setup lang="ts">
import type { User } from '@shared/types'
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
    <td>{{ user.email }}</td>
    <td>
      <UiBadge :variant="user.role === 'admin' ? 'default' : 'secondary'">
        {{ user.role === 'admin' ? 'Админ' : 'Пользователь' }}
      </UiBadge>
    </td>
    <td class="text-muted">{{ formatDate(user.created_at) }}</td>
  </tr>
</template>
