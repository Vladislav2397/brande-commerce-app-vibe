<script setup lang="ts">
import OrderCard from '@entities/order/ui/OrderCard.vue'
import UiButton from '@shared/ui/UiButton.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  middleware: 'auth',
})

usePageTitle('Мои заказы')

const { data, pending, error, refresh } = await useFetch('/api/orders')
</script>

<template>
  <div class="container orders-page">
    <div class="orders-page__header">
      <h1 class="page-title">
        Мои заказы
      </h1>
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

    <div v-else-if="data?.orders?.length" class="orders-page__list">
      <OrderCard
        v-for="order in data.orders"
        :key="order.id"
        :order="order"
      />
    </div>

    <div v-else class="empty-state">
      <p>У вас пока нет заказов</p>
      <NuxtLink to="/">
        <UiButton variant="outline" class="orders-page__catalog-btn">
          Перейти в каталог
        </UiButton>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
.orders-page {
  max-width: 720px;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 2rem;

    .page-title {
      margin-bottom: 0;
    }
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  &__catalog-btn {
    margin-top: 1rem;
  }
}
</style>
