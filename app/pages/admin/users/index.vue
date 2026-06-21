<script setup lang="ts">
import UserRow from '@entities/user/ui/UserRow.vue'
import UiTable from '@shared/ui/UiTable.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { data, pending, error } = await useFetch('/api/admin/users')
</script>

<template>
  <div>
    <h1 class="page-title">
      Пользователи
    </h1>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить пользователей
    </div>

    <UiTable v-else-if="data?.users?.length">
      <template #head>
        <tr>
          <th>Email</th>
          <th>Роль</th>
          <th>Дата регистрации</th>
        </tr>
      </template>
      <UserRow
        v-for="user in data.users"
        :key="user.id"
        :user="user"
      />
    </UiTable>

    <div v-else class="empty-state">
      Пользователи не найдены
    </div>
  </div>
</template>
