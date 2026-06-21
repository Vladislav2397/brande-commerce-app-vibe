<script setup lang="ts">
import type { Order } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'

defineProps<{
  order: Order
}>()
</script>

<template>
  <div class="order-summary">
    <div class="order-summary__header">
      <span>Заказ #{{ order.id }}</span>
      <span class="order-summary__total">{{ formatPrice(order.total) }}</span>
    </div>
    <p class="order-summary__address text-muted text-sm">
      {{ order.shipping_address }}
    </p>
    <ul v-if="order.items?.length" class="order-summary__items">
      <li v-for="item in order.items" :key="item.id">
        {{ item.product_name }} × {{ item.quantity }}
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.order-summary {
  padding: 1rem 0;
  border-bottom: 1px solid var(--border);

  &:last-child {
    border-bottom: none;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  &__total {
    color: var(--foreground);
  }

  &__address {
    margin-bottom: 0.5rem;
  }

  &__items {
    list-style: none;
    font-size: 0.875rem;
    color: var(--muted-foreground);

    li {
      padding: 0.125rem 0;
    }
  }
}
</style>
