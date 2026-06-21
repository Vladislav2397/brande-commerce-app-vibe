<script setup lang="ts">
import type { Order } from '@shared/types'
import AdminOrderRow from '@features/admin-order/ui/AdminOrderRow.vue'
import AdminOrdersFilters from '@features/admin-order/ui/AdminOrdersFilters.vue'
import { useAdminOrdersQuery } from '@features/admin-order/model/useAdminOrdersQuery'
import UiButton from '@shared/ui/UiButton.vue'
import UiSortHeader from '@shared/ui/UiSortHeader.vue'
import UiTable from '@shared/ui/UiTable.vue'
import UiPagination from '@shared/ui/UiPagination.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'
import { useAdminNewOrdersBadge } from '@features/admin-order/model/useAdminNewOrdersBadge'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

usePageTitle('Заказы')

const { markOrdersAsSeen } = useAdminNewOrdersBadge()

onMounted(() => {
  markOrdersAsSeen()
})

const PAGE_SIZE = 10
const {
  apiQuery,
  statusFilter,
  userIdFilter,
  dateFrom,
  dateTo,
  hasActiveFilters,
  getSortState,
  toggleSort,
  updateQuery,
  resetFilters,
  goPrev,
  goNext,
} = useAdminOrdersQuery(PAGE_SIZE)

const { data: usersData } = await useFetch('/api/admin/users', {
  query: { limit: 100, offset: 0 },
})

const { data, pending, error, refresh } = await useFetch('/api/admin/orders', {
  query: apiQuery,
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

    <AdminOrdersFilters
      :users="usersData?.users ?? []"
      :status-filter="statusFilter"
      :user-id-filter="userIdFilter"
      :date-from="dateFrom"
      :date-to="dateTo"
      :has-active-filters="hasActiveFilters"
      @update="updateQuery"
      @reset="resetFilters"
    />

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
          <th>
            <UiSortHeader
              label="Дата"
              :state="getSortState('date')"
              @toggle="toggleSort('date')"
            />
          </th>
          <th>Сумма</th>
          <th>
            <UiSortHeader
              label="Статус"
              :state="getSortState('status')"
              @toggle="toggleSort('status')"
            />
          </th>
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
      {{ hasActiveFilters ? 'Заказы не найдены по заданным фильтрам' : 'Заказов пока нет' }}
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.orders-table {
  :deep(th),
  :deep(td) {
    vertical-align: middle;
    white-space: nowrap;
  }

  :deep(th:nth-child(1)),
  :deep(td:nth-child(1)) {
    min-width: 4rem;
  }

  :deep(th:nth-child(2)),
  :deep(td:nth-child(2)) {
    min-width: 11rem;
    white-space: normal;
  }

  :deep(th:nth-child(3)),
  :deep(td:nth-child(3)) {
    min-width: 10rem;
  }

  :deep(th:nth-child(4)),
  :deep(td:nth-child(4)) {
    min-width: 7rem;
  }

  :deep(th:nth-child(5)),
  :deep(td:nth-child(5)) {
    min-width: 11rem;
    white-space: normal;
  }

  :deep(th:nth-child(6)),
  :deep(td:nth-child(6)) {
    min-width: 14rem;
    white-space: normal;
  }

  :deep(th:nth-child(7)),
  :deep(td:nth-child(7)) {
    min-width: 12rem;
    white-space: normal;
  }
}
</style>
