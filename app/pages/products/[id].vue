<script setup lang="ts">
import { formatPrice } from '@shared/lib/formatPrice'
import { useCart } from '@features/cart/model/useCart'
import UiButton from '@shared/ui/UiButton.vue'
import UiCard from '@shared/ui/UiCard.vue'

const route = useRoute()
const productId = computed(() => Number(route.params.id))

const { data, pending, error } = await useFetch(`/api/products/${productId.value}`)
const { addItem } = useCart()

function handleAddToCart() {
  if (!data.value?.product) return

  const p = data.value.product
  addItem({
    productId: p.id,
    name: p.name,
    price: p.price,
    imageUrl: p.image_url,
  })
}
</script>

<template>
  <div class="container">
    <div v-if="pending" class="empty-state">
      Загрузка...
    </div>

    <div v-else-if="error" class="alert alert--error">
      Товар не найден
    </div>

    <div v-else-if="data?.product" class="product-detail">
      <div class="product-detail__image">
        <img
          v-if="data.product.image_url"
          :src="data.product.image_url"
          :alt="data.product.name"
        >
        <div v-else class="product-detail__placeholder">
          Нет фото
        </div>
      </div>

      <UiCard class="product-detail__info">
        <h1>{{ data.product.name }}</h1>
        <p class="product-detail__price">
          {{ formatPrice(data.product.price) }}
        </p>
        <p class="product-detail__description text-muted">
          {{ data.product.description }}
        </p>
        <p class="text-sm text-muted">
          В наличии: {{ data.product.stock }} шт.
        </p>

        <template #footer>
          <UiButton
            :disabled="data.product.stock === 0"
            @click="handleAddToCart"
          >
            {{ data.product.stock > 0 ? 'Добавить в корзину' : 'Нет в наличии' }}
          </UiButton>
          <NuxtLink to="/cart">
            <UiButton variant="outline">
              Перейти в корзину
            </UiButton>
          </NuxtLink>
        </template>
      </UiCard>
    </div>
  </div>
</template>

<style scoped lang="scss">
.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: start;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }

  &__image {
    aspect-ratio: 1;
    border-radius: var(--radius);
    overflow: hidden;
    background-color: var(--muted);
    border: 1px solid var(--border);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--muted-foreground);
  }

  &__price {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 1rem 0;
  }

  &__description {
    margin-bottom: 1rem;
    line-height: 1.7;
  }
}
</style>
