<script setup lang="ts">
import type { AdminAnalytics } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import StatCard from '@features/admin-analytics/ui/StatCard.vue'
import OrdersChart from '@features/admin-analytics/ui/OrdersChart.vue'
import PopularProductsChart from '@features/admin-analytics/ui/PopularProductsChart.vue'
import OrdersByStatusChart from '@features/admin-analytics/ui/OrdersByStatusChart.vue'
import UiButton from '@shared/ui/UiButton.vue'

defineProps<{
  analytics: AdminAnalytics
  pending?: boolean
}>()

defineEmits<{
  refresh: []
}>()
</script>

<template>
  <div class="admin-dashboard">
    <div class="admin-dashboard__header">
      <div>
        <h1>Дашборд</h1>
        <p class="admin-dashboard__subtitle text-muted">
          Аналитика по магазину
        </p>
      </div>
      <UiButton variant="outline" size="sm" :disabled="pending" @click="$emit('refresh')">
        Обновить
      </UiButton>
    </div>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <template v-else>
      <section class="admin-dashboard__stats">
        <StatCard
          label="Пользователи"
          :value="String(analytics.summary.usersCount)"
        />
        <StatCard
          label="Товары"
          :value="String(analytics.summary.productsCount)"
        />
        <StatCard
          label="Заказы"
          :value="String(analytics.summary.ordersCount)"
        />
        <StatCard
          label="Выручка"
          :value="formatPrice(analytics.summary.totalRevenue)"
          hint="Без отменённых заказов"
        />
        <StatCard
          label="Средний чек"
          :value="formatPrice(analytics.summary.averageOrderValue)"
        />
        <StatCard
          label="Избранное"
          :value="String(analytics.summary.favoritesCount)"
          hint="Добавлений в избранное"
        />
      </section>

      <section class="admin-dashboard__charts">
        <OrdersChart :data="analytics.ordersByDay" />
      </section>

      <section class="admin-dashboard__grid">
        <PopularProductsChart :products="analytics.popularProducts" />
        <OrdersByStatusChart :data="analytics.ordersByStatus" />
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.admin-dashboard {
  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 2rem;

    h1 {
      margin-bottom: 0.25rem;
    }
  }

  &__subtitle {
    margin: 0;
    font-size: 0.875rem;
  }

  &__stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  &__charts {
    margin-bottom: 1.5rem;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 1.5rem;
    align-items: start;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }
  }
}
</style>
