<script setup lang="ts">
import UserRow from '@entities/user/ui/UserRow.vue'
import { useOffsetPagination } from '@shared/lib/useOffsetPagination'
import UiTable from '@shared/ui/UiTable.vue'
import UiPagination from '@shared/ui/UiPagination.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Пользователи')

const PAGE_SIZE = 10
const { query, goPrev, goNext } = useOffsetPagination(PAGE_SIZE)

const { data, pending, error } = await useFetch('/api/admin/users', {
  query,
})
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
          <th>Имя</th>
          <th>Роль</th>
          <th>Дата регистрации</th>
        </tr>
      </template>
      <UserRow
        v-for="user in data.users"
        :key="user.id"
        :user="user"
      />
      <template v-if="data.pagination" #footer>
        <UiPagination
          :pagination="data.pagination"
          @prev="goPrev(data.pagination.total)"
          @next="goNext(data.pagination.total)"
        />
      </template>
    </UiTable>

    <div v-else class="empty-state">
      Пользователи не найдены
    </div>
  </div>
</template>
