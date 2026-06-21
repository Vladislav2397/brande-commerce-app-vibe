<script setup lang="ts">
import ProductCard from '@entities/product/ui/ProductCard.vue'
import UiPagination from '@shared/ui/UiPagination.vue'
import { useOffsetPagination } from '@shared/lib/useOffsetPagination'
import { usePageTitle } from '@shared/lib/usePageTitle'

const PAGE_SIZE = 20
const { query, goPrev, goNext } = useOffsetPagination(PAGE_SIZE)

const { data, pending, error } = await useFetch('/api/products', {
  query,
})

usePageTitle('Каталог')
</script>

<template>
  <div class="container">
    <h1 class="page-title">
      Каталог товаров
    </h1>

    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Не удалось загрузить товары
    </div>

    <template v-else-if="data?.products?.length">
      <div class="grid-products">
        <ProductCard
          v-for="product in data.products"
          :key="product.id"
          :product="product"
        />
      </div>

      <div v-if="data.pagination" class="catalog-pagination">
        <UiPagination
          :pagination="data.pagination"
          @prev="goPrev(data.pagination.total)"
          @next="goNext(data.pagination.total)"
        />
      </div>
    </template>

    <div v-else class="empty-state">
      Товары пока не добавлены
    </div>
  </div>
</template>

<style scoped lang="scss">
.catalog-pagination {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
}
</style>
