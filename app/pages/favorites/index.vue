<script setup lang="ts">
import ProductCard from '@entities/product/ui/ProductCard.vue'
import UiButton from '@shared/ui/UiButton.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  middleware: 'auth',
})

usePageTitle('Избранное')

const { data, pending, error, refresh } = await useFetch('/api/favorites')
</script>

<template>
  <div class="container favorites-page">
    <div class="favorites-page__header">
      <h1 class="page-title">
        Избранное
      </h1>
      <UiButton variant="outline" size="sm" :disabled="pending" @click="refresh()">
        Обновить
      </UiButton>
    </div>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить избранное
    </div>

    <div v-else-if="data?.products?.length" class="grid-products">
      <ProductCard
        v-for="product in data.products"
        :key="product.id"
        :product="product"
      />
    </div>

    <div v-else class="empty-state">
      <p>В избранном пока нет товаров</p>
      <NuxtLink to="/">
        <UiButton variant="outline" class="favorites-page__catalog-btn">
          Перейти в каталог
        </UiButton>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
.favorites-page {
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

  &__catalog-btn {
    margin-top: 1rem;
  }
}
</style>
