<script setup lang="ts">
import type { Order } from '@shared/types'
import AdminOrderRow from '@features/admin-order/ui/AdminOrderRow.vue'
import { useOffsetPagination } from '@shared/lib/useOffsetPagination'
import UiButton from '@shared/ui/UiButton.vue'
import UiTable from '@shared/ui/UiTable.vue'
import UiPagination from '@shared/ui/UiPagination.vue'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const PAGE_SIZE = 10
const { query, goPrev, goNext } = useOffsetPagination(PAGE_SIZE)

const { data, pending, error, refresh } = await useFetch('/api/admin/orders', {
  query,
})

function handleUpdated(updatedOrder: Order) {
  if (!data.value?.orders) return

  const index = data.value.orders.findIndex((order) => order.id === updatedOrder.id)
  if (index !== -1) {
    data.value.orders[index] = updatedOrder
  }
}
</script>

<template>
  <div>
    <div class="admin-header">
      <h1>Заказы</h1>
      <UiButton variant="outline" size="sm" :disabled="pending" @click="refresh()">
        Обновить
      </UiButton>
    </div>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить заказы
    </div>

    <UiTable v-else-if="data?.orders?.length" class="orders-table">
      <template #head>
        <tr>
          <th>№</th>
          <th>Пользователь</th>
          <th>Дата</th>
          <th>Сумма</th>
          <th>Статус</th>
          <th>Адрес</th>
          <th>Товары</th>
        </tr>
      </template>
      <AdminOrderRow
        v-for="order in data.orders"
        :key="order.id"
        :order="order"
        @updated="handleUpdated"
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
      Заказов пока нет
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.orders-table {
  :deep(th),
  :deep(td) {
    vertical-align: top;
  }
}
</style>
