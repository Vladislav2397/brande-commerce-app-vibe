<script setup lang="ts">
import type { AdminOrdersByStatus } from '@shared/types'
import { formatOrderStatus } from '@shared/lib/formatOrder'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  data: AdminOrdersByStatus[]
}>()

const total = computed(() =>
  props.data.reduce((sum, item) => sum + item.count, 0),
)

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  processing: '#3b82f6',
  completed: '#22c55e',
  cancelled: '#ef4444',
}

function statusColor(status: string) {
  return STATUS_COLORS[status] ?? 'var(--primary)'
}

function statusPercent(count: number) {
  if (total.value === 0) return 0
  return Math.round((count / total.value) * 100)
}
</script>

<template>
  <UiCard>
    <template #header>
      <div>
        <h2 class="orders-status__title">
          Заказы по статусам
        </h2>
        <p class="orders-status__subtitle text-muted text-sm">
          Всего: {{ total }}
        </p>
      </div>
    </template>

    <ul v-if="data.length" class="orders-status__list">
      <li
        v-for="item in data"
        :key="item.status"
        class="orders-status__item"
      >
        <div class="orders-status__header">
          <span class="orders-status__label">
            <span
              class="orders-status__dot"
              :style="{ backgroundColor: statusColor(item.status) }"
            />
            {{ formatOrderStatus(item.status) }}
          </span>
          <span class="orders-status__count">
            {{ item.count }}
            <span class="orders-status__percent text-muted">
              ({{ statusPercent(item.count) }}%)
            </span>
          </span>
        </div>
        <div class="orders-status__track">
          <div
            class="orders-status__bar"
            :style="{
              width: `${statusPercent(item.count)}%`,
              backgroundColor: statusColor(item.status),
            }"
          />
        </div>
      </li>
    </ul>

    <p v-else class="orders-status__empty text-muted text-sm">
      Заказов пока нет
    </p>
  </UiCard>
</template>

<style scoped lang="scss">
.orders-status {
  &__title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  &__subtitle {
    margin: 0;
  }

  &__list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.375rem;
  }

  &__label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
  }

  &__dot {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 999px;
    flex-shrink: 0;
  }

  &__count {
    font-size: 0.875rem;
    font-weight: 600;
  }

  &__percent {
    font-weight: 400;
  }

  &__track {
    height: 0.5rem;
    border-radius: 999px;
    background-color: var(--muted);
    overflow: hidden;
  }

  &__bar {
    height: 100%;
    border-radius: 999px;
    min-width: 0;
    transition: width 0.2s ease;
  }

  &__empty {
    padding: 2rem 0;
    text-align: center;
  }
}
</style>
