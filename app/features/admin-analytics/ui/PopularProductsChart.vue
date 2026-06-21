<script setup lang="ts">
import type { AdminPopularProduct } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import UiHorizontalBarList from '@shared/ui/UiHorizontalBarList.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  products: AdminPopularProduct[]
}>()

const chartItems = computed(() =>
  props.products.map((product) => ({
    label: product.name,
    value: product.ordersQuantity + product.favoritesCount,
    imageUrl: product.image_url || undefined,
    meta: `${product.ordersQuantity} заказов · ${product.favoritesCount} в избранном · ${formatPrice(product.revenue)}`,
  })),
)
</script>

<template>
  <UiCard>
    <template #header>
      <div>
        <h2 class="popular-products__title">
          Популярные товары
        </h2>
        <p class="popular-products__subtitle text-muted text-sm">
          По заказам и добавлениям в избранное
        </p>
      </div>
    </template>

    <UiHorizontalBarList :items="chartItems" />
  </UiCard>
</template>

<style scoped lang="scss">
.popular-products {
  &__title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  &__subtitle {
    margin: 0;
  }
}
</style>
