<script setup lang="ts">
import type { AdminOrdersByDay } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import UiBarChart from '@shared/ui/UiBarChart.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  data: AdminOrdersByDay[]
}>()

const chartItems = computed(() =>
  props.data.map((item) => ({
    label: item.date,
    value: item.ordersCount,
    title: `${item.date}: ${item.ordersCount} заказов, ${formatPrice(item.revenue)}`,
  })),
)

const totalOrders = computed(() =>
  props.data.reduce((sum, item) => sum + item.ordersCount, 0),
)

const totalRevenue = computed(() =>
  props.data.reduce((sum, item) => sum + item.revenue, 0),
)
</script>

<template>
  <UiCard>
    <template #header>
      <div class="orders-chart__header">
        <div>
          <h2 class="orders-chart__title">
            Заказы за 30 дней
          </h2>
          <p class="orders-chart__subtitle text-muted text-sm">
            Количество заказов по дням
          </p>
        </div>
        <div class="orders-chart__summary">
          <span class="orders-chart__summary-item">
            <strong>{{ totalOrders }}</strong> заказов
          </span>
          <span class="orders-chart__summary-item text-muted">
            {{ formatPrice(totalRevenue) }} выручки
          </span>
        </div>
      </div>
    </template>

    <UiBarChart :items="chartItems" :height="240" />
  </UiCard>
</template>

<style scoped lang="scss">
.orders-chart {
  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  &__title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  &__subtitle {
    margin: 0;
  }

  &__summary {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
    font-size: 0.875rem;
  }

  &__summary-item strong {
    font-weight: 700;
  }
}
</style>
