<script setup lang="ts">
import type { Order } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import { formatOrderDate, formatOrderStatus } from '@shared/lib/formatOrder'
import UiCard from '@shared/ui/UiCard.vue'
import UiBadge from '@shared/ui/UiBadge.vue'

defineProps<{
  order: Order
}>()
</script>

<template>
  <UiCard class="order-card">
    <template #header>
      <div class="order-card__header">
        <div>
          <h3 class="order-card__title">
            Заказ #{{ order.id }}
          </h3>
          <p class="order-card__date text-muted text-sm">
            {{ formatOrderDate(order.created_at) }}
          </p>
        </div>
        <UiBadge variant="secondary">
          {{ formatOrderStatus(order.status) }}
        </UiBadge>
      </div>
    </template>

    <ul v-if="order.items?.length" class="order-card__items">
      <li v-for="item in order.items" :key="item.id" class="order-card__item">
        <NuxtLink :to="`/products/${item.product_id}`" class="order-card__product">
          {{ item.product_name }}
          <span v-if="item.variant_label" class="order-card__variant"> — {{ item.variant_label }}</span>
        </NuxtLink>
        <span class="order-card__item-meta text-muted text-sm">
          {{ item.quantity }} × {{ formatPrice(item.price_at_purchase) }}
        </span>
      </li>
    </ul>

    <p class="order-card__address text-sm text-muted">
      Доставка: {{ order.shipping_address }}
    </p>

    <template #footer>
      <span class="order-card__total">
        Итого: {{ formatPrice(order.total) }}
      </span>
    </template>
  </UiCard>
</template>

<style scoped lang="scss">
.order-card {
  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
  }

  &__title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  &__items {
    list-style: none;
    margin-bottom: 1rem;
  }

  &__item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--border);

    &:last-child {
      border-bottom: none;
    }
  }

  &__product {
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }

  &__variant {
    font-weight: 400;
    color: var(--muted-foreground);
  }

  &__address {
    margin-bottom: 0.5rem;
  }

  &__total {
    font-size: 1.125rem;
    font-weight: 700;
  }
}
</style>
