<script setup lang="ts">
import type { User } from '@shared/types'
import { formatOrderStatus, ORDER_STATUSES } from '@shared/lib/formatOrder'
import { formatUserDisplay } from '@shared/lib/formatUser'
import UiButton from '@shared/ui/UiButton.vue'
import UiInput from '@shared/ui/UiInput.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiSelect from '@shared/ui/UiSelect.vue'

defineProps<{
  users: User[]
  statusFilter: string
  userIdFilter: string
  dateFrom: string
  dateTo: string
  hasActiveFilters: boolean
}>()

const emit = defineEmits<{
  update: [updates: Record<string, string | undefined>]
  reset: []
}>()

function onStatusChange(value: string) {
  emit('update', { status: value || undefined })
}

function onUserChange(value: string) {
  emit('update', { userId: value || undefined })
}

function onDateFromChange(value: string) {
  emit('update', { dateFrom: value || undefined })
}

function onDateToChange(value: string) {
  emit('update', { dateTo: value || undefined })
}
</script>

<template>
  <section class="admin-orders-filters">
    <h2 class="admin-orders-filters__title">
      Фильтры
    </h2>

    <div class="admin-orders-filters__grid">
      <div class="admin-orders-filters__field">
        <UiLabel html-for="orders-filter-status">Статус</UiLabel>
        <UiSelect
          id="orders-filter-status"
          :model-value="statusFilter"
          @update:model-value="onStatusChange"
        >
          <option value="">
            Все статусы
          </option>
          <option v-for="status in ORDER_STATUSES" :key="status" :value="status">
            {{ formatOrderStatus(status) }}
          </option>
        </UiSelect>
      </div>

      <div class="admin-orders-filters__field">
        <UiLabel html-for="orders-filter-user">Пользователь</UiLabel>
        <UiSelect
          id="orders-filter-user"
          :model-value="userIdFilter"
          @update:model-value="onUserChange"
        >
          <option value="">
            Все пользователи
          </option>
          <option v-for="user in users" :key="user.id" :value="String(user.id)">
            {{ formatUserDisplay(user) }}
          </option>
        </UiSelect>
      </div>

      <div class="admin-orders-filters__field">
        <UiLabel html-for="orders-filter-date-from">Дата от</UiLabel>
        <UiInput
          id="orders-filter-date-from"
          type="date"
          :model-value="dateFrom"
          @update:model-value="onDateFromChange"
        />
      </div>

      <div class="admin-orders-filters__field">
        <UiLabel html-for="orders-filter-date-to">Дата до</UiLabel>
        <UiInput
          id="orders-filter-date-to"
          type="date"
          :model-value="dateTo"
          @update:model-value="onDateToChange"
        />
      </div>
    </div>

    <UiButton
      v-if="hasActiveFilters"
      variant="ghost"
      size="sm"
      class="admin-orders-filters__reset"
      @click="emit('reset')"
    >
      Сбросить фильтры
    </UiButton>
  </section>
</template>

<style scoped lang="scss">
.admin-orders-filters {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  margin-bottom: 1.5rem;
  padding: 1.25rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background-color: var(--card);

  &__title {
    font-size: 0.875rem;
    font-weight: 600;
    margin: 0;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;

    @media (max-width: 1100px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  &__reset {
    align-self: flex-start;
  }
}
</style>
