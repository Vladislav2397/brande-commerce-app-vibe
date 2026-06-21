<script setup lang="ts">
import type { Order } from '@shared/types'
import { updateAdminOrder } from '@shared/api'
import { formatPrice } from '@shared/lib/formatPrice'
import { formatOrderDate, formatOrderStatus, ORDER_STATUSES } from '@shared/lib/formatOrder'
import { formatUserDisplay } from '@shared/lib/formatUser'
import { useAdminNewOrdersBadge } from '@features/admin-order/model/useAdminNewOrdersBadge'
import UiButton from '@shared/ui/UiButton.vue'
import UiSelect from '@shared/ui/UiSelect.vue'
import UiTextarea from '@shared/ui/UiTextarea.vue'

const props = defineProps<{
  order: Order
}>()

const { isOrderUnread, markOrderAsRead } = useAdminNewOrdersBadge()
const unread = computed(() => isOrderUnread(props.order))

const emit = defineEmits<{
  updated: [order: Order]
}>()

const status = ref(props.order.status)
const statusSaving = ref(false)
const statusError = ref('')

const isEditingAddress = ref(false)
const shippingAddress = ref(props.order.shipping_address)
const addressSaving = ref(false)
const addressError = ref('')

watch(
  () => props.order.status,
  (value) => {
    status.value = value
  },
)

watch(
  () => props.order.shipping_address,
  (value) => {
    shippingAddress.value = value
  },
)

async function onStatusUpdate(newStatus: string) {
  status.value = newStatus
  if (newStatus === props.order.status) return

  statusError.value = ''
  statusSaving.value = true

  try {
    const { order } = await updateAdminOrder(props.order.id, { status: newStatus })
    if (newStatus !== 'pending') {
      markOrderAsRead(props.order.id)
    }
    emit('updated', order)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    statusError.value = err.data?.message || 'Не удалось обновить статус'
    status.value = props.order.status
  } finally {
    statusSaving.value = false
  }
}

function startAddressEdit() {
  shippingAddress.value = props.order.shipping_address
  addressError.value = ''
  isEditingAddress.value = true
}

function cancelAddressEdit() {
  shippingAddress.value = props.order.shipping_address
  addressError.value = ''
  isEditingAddress.value = false
}

async function saveAddress() {
  const nextAddress = shippingAddress.value.trim()

  if (nextAddress.length < 5) {
    addressError.value = 'Адрес должен содержать минимум 5 символов'
    return
  }

  if (nextAddress === props.order.shipping_address) {
    isEditingAddress.value = false
    return
  }

  addressError.value = ''
  addressSaving.value = true

  try {
    const { order } = await updateAdminOrder(props.order.id, { shippingAddress: nextAddress })
    emit('updated', order)
    isEditingAddress.value = false
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    addressError.value = err.data?.message || 'Не удалось обновить адрес'
  } finally {
    addressSaving.value = false
  }
}

function handleMarkAsRead() {
  markOrderAsRead(props.order.id)
}
</script>

<template>
  <tr class="admin-order-row" :class="{ 'admin-order-row--unread': unread }">
    <td class="admin-order-row__id">
      #{{ order.id }}
    </td>
    <td class="admin-order-row__read">
      <UiButton
        v-if="unread"
        variant="outline"
        size="sm"
        @click="handleMarkAsRead"
      >
        Прочитано
      </UiButton>
    </td>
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
        :disabled="statusSaving"
        @update:model-value="onStatusUpdate"
      >
        <option v-for="item in ORDER_STATUSES" :key="item" :value="item">
          {{ formatOrderStatus(item) }}
        </option>
      </UiSelect>
      <p v-if="statusError" class="admin-order-row__error text-destructive text-sm">
        {{ statusError }}
      </p>
    </td>
    <td class="admin-order-row__address">
      <div v-if="isEditingAddress" class="admin-order-row__address-edit">
        <UiTextarea
          v-model="shippingAddress"
          class="admin-order-row__address-input"
          :rows="3"
          :disabled="addressSaving"
        />
        <div class="admin-order-row__address-actions">
          <UiButton size="sm" :loading="addressSaving" @click="saveAddress">
            Сохранить
          </UiButton>
          <UiButton size="sm" variant="outline" :disabled="addressSaving" @click="cancelAddressEdit">
            Отмена
          </UiButton>
        </div>
        <p v-if="addressError" class="admin-order-row__error text-destructive text-sm">
          {{ addressError }}
        </p>
      </div>
      <div v-else class="admin-order-row__address-view">
        <p class="admin-order-row__address-text">
          {{ order.shipping_address }}
        </p>
        <UiButton
          variant="ghost"
          size="sm"
          class="admin-order-row__address-btn"
          @click="startAddressEdit"
        >
          Изменить
        </UiButton>
      </div>
    </td>
    <td class="admin-order-row__items">
      <ul v-if="order.items?.length">
        <li v-for="item in order.items" :key="item.id">
          {{ item.product_name }}<span v-if="item.variant_label"> ({{ item.variant_label }})</span> × {{ item.quantity }}
        </li>
      </ul>
    </td>
  </tr>
</template>

<style scoped lang="scss">
.admin-order-row {
  &--unread {
    background-color: color-mix(in srgb, var(--destructive) 6%, transparent);
  }

  &__id {
    white-space: nowrap;
  }

  &__read {
    min-width: 7rem;
  }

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

  &__address-text {
    margin: 0;
    line-height: 1.5;
  }

  &__address-btn {
    margin-top: 0.375rem;
    padding-left: 0;
    padding-right: 0;
    height: auto;
  }

  &__address-edit {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  &__address-input {
    min-width: 14rem;
  }

  &__address-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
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
