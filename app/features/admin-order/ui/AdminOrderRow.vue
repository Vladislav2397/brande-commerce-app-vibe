<script setup lang="ts">
import type { Order } from '@shared/types'
import { updateOrderStatus } from '@shared/api'
import { formatPrice } from '@shared/lib/formatPrice'
import { formatOrderDate, formatOrderStatus, ORDER_STATUSES } from '@shared/lib/formatOrder'
import { formatUserDisplay } from '@shared/lib/formatUser'
import UiSelect from '@shared/ui/UiSelect.vue'

const props = defineProps<{
  order: Order
}>()

const emit = defineEmits<{
  updated: [order: Order]
}>()

const status = ref(props.order.status)
const saving = ref(false)
const error = ref('')

watch(
  () => props.order.status,
  (value) => {
    status.value = value
  },
)

async function onStatusUpdate(newStatus: string) {
  status.value = newStatus
  if (newStatus === props.order.status) return

  error.value = ''
  saving.value = true

  try {
    const { order } = await updateOrderStatus(props.order.id, newStatus)
    emit('updated', order)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Не удалось обновить статус'
    status.value = props.order.status
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <tr class="admin-order-row">
    <td>#{{ order.id }}</td>
    <td>
      <span class="admin-order-row__user">{{ formatUserDisplay({ name: order.user_name, email: order.user_email || '' }) }}</span>
      <span v-if="order.user_name" class="admin-order-row__email text-muted text-sm">
        {{ order.user_email }}
      </span>
    </td>
    <td class="admin-order-row__date">
      {{ formatOrderDate(order.created_at) }}
    </td>
    <td>{{ formatPrice(order.total) }}</td>
    <td>
      <UiSelect
        :model-value="status"
        class="admin-order-row__select"
        :disabled="saving"
        @update:model-value="onStatusUpdate"
      >
        <option v-for="item in ORDER_STATUSES" :key="item" :value="item">
          {{ formatOrderStatus(item) }}
        </option>
      </UiSelect>
      <p v-if="error" class="admin-order-row__error text-destructive text-sm">
        {{ error }}
      </p>
    </td>
    <td class="admin-order-row__address">
      {{ order.shipping_address }}
    </td>
    <td class="admin-order-row__items">
      <ul v-if="order.items?.length">
        <li v-for="item in order.items" :key="item.id">
          {{ item.product_name }} × {{ item.quantity }}
        </li>
      </ul>
    </td>
  </tr>
</template>

<style scoped lang="scss">
.admin-order-row {
  &__date,
  &__address,
  &__items {
    font-size: 0.875rem;
  }

  &__user {
    display: block;
    font-weight: 500;
  }

  &__email {
    display: block;
    margin-top: 0.125rem;
  }

  &__select {
    min-width: 160px;
  }

  &__address {
    min-width: 14rem;
    white-space: normal;
  }

  &__items {
    min-width: 12rem;

    ul {
      list-style: none;
      color: var(--muted-foreground);
    }

    li {
      padding: 0.125rem 0;
    }
  }

  &__error {
    margin-top: 0.25rem;
  }
}
</style>
