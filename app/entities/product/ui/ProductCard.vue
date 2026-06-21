<script setup lang="ts">
import type { Product } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import { useCart } from '@features/cart/model/useCart'
import UiButton from '@shared/ui/UiButton.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  product: Product
}>()

const { addItem } = useCart()

function handleAddToCart() {
  addItem({
    productId: props.product.id,
    name: props.product.name,
    price: props.product.price,
    imageUrl: props.product.image_url,
  })
}
</script>

<template>
  <UiCard class="product-card">
    <NuxtLink :to="`/products/${product.id}`" class="product-card__link">
      <div class="product-card__image">
        <img
          v-if="product.image_url"
          :src="product.image_url"
          :alt="product.name"
          loading="lazy"
        >
        <div v-else class="product-card__placeholder">
          Нет фото
        </div>
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">{{ product.name }}</h3>
        <p class="product-card__price">{{ formatPrice(product.price) }}</p>
      </div>
    </NuxtLink>
    <template #footer>
      <UiButton size="sm" class="product-card__btn" @click="handleAddToCart">
        В корзину
      </UiButton>
    </template>
  </UiCard>
</template>

<style scoped lang="scss">
.product-card {
  display: flex;
  flex-direction: column;
  height: 100%;

  &__link {
    display: block;
    flex: 1;
  }

  &__image {
    aspect-ratio: 4 / 3;
    overflow: hidden;
    border-radius: calc(var(--radius) - 2px);
    margin-bottom: 1rem;
    background-color: var(--muted);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.2s;
    }

    &:hover img {
      transform: scale(1.03);
    }
  }

  &__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  &__title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
    line-height: 1.4;
  }

  &__price {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--foreground);
  }

  &__btn {
    width: 100%;
  }
}
</style>
