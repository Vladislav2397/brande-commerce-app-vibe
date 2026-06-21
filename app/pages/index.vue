<script setup lang="ts">
import ProductCard from '@entities/product/ui/ProductCard.vue'

const { data, pending, error } = await useFetch('/api/products')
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

    <div v-else-if="data?.products?.length" class="grid-products">
      <ProductCard
        v-for="product in data.products"
        :key="product.id"
        :product="product"
      />
    </div>

    <div v-else class="empty-state">
      Товары пока не добавлены
    </div>
  </div>
</template>
