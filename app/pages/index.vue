<script setup lang="ts">
import ProductCard from '@entities/product/ui/ProductCard.vue'
import CategoryFilter from '@features/catalog/ui/CategoryFilter.vue'
import UiPagination from '@shared/ui/UiPagination.vue'
import { useOffsetPagination } from '@shared/lib/useOffsetPagination'
import { usePageTitle } from '@shared/lib/usePageTitle'

const PAGE_SIZE = 20
const route = useRoute()
const { query, goPrev, goNext } = useOffsetPagination(PAGE_SIZE)

const categoryFilter = ref(
  typeof route.query.category === 'string' ? route.query.category : '',
)

watch(
  () => route.query.category,
  (value) => {
    categoryFilter.value = typeof value === 'string' ? value : ''
  },
)

const apiQuery = computed(() => ({
  ...query.value,
  ...(categoryFilter.value ? { category: categoryFilter.value } : {}),
}))

const { data: categoriesData } = await useFetch('/api/categories')

const { data, pending, error, refresh } = await useFetch('/api/products', {
  query: apiQuery,
})

watch(categoryFilter, () => {
  query.value = { ...query.value, offset: 0 }
  refresh()
})

usePageTitle('Каталог')
</script>

<template>
  <div class="container">
    <div class="catalog-header">
      <h1 class="page-title">
        Каталог товаров
      </h1>
      <CategoryFilter
        v-if="categoriesData?.categories?.length"
        v-model="categoryFilter"
      />
    </div>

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
      {{ categoryFilter ? 'В этой категории пока нет товаров' : 'Товары пока не добавлены' }}
    </div>
  </div>
</template>

<style scoped lang="scss">
.catalog-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;

  .page-title {
    margin-bottom: 0;
  }
}

.catalog-pagination {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
}
</style>
