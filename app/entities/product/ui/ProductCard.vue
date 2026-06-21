<script setup lang="ts">
import type { Product } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import { useCart } from '@features/cart/model/useCart'
import FavoriteButton from '@features/favorites/ui/FavoriteButton.vue'
import UiButton from '@shared/ui/UiButton.vue'
import UiCard from '@shared/ui/UiCard.vue'

const props = defineProps<{
  product: Product
}>()

const { addItem, getItemQuantity } = useCart()
const cartMessage = ref('')

const priceLabel = computed(() =>
  props.product.has_variants ? `от ${formatPrice(props.product.price)}` : formatPrice(props.product.price),
)

const inCart = computed(() => getItemQuantity(props.product.id))
const canAdd = computed(() =>
  !props.product.has_variants && props.product.stock > 0 && inCart.value < props.product.stock,
)

function handleAddToCart() {
  if (props.product.has_variants) return

  cartMessage.value = ''

  const result = addItem({
    productId: props.product.id,
    name: props.product.name,
    price: props.product.price,
    imageUrl: props.product.image_url,
    stock: props.product.stock,
  })

  if (!result.success && result.message) {
    cartMessage.value = result.message
  }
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
        <p v-if="product.category" class="product-card__category text-muted text-sm">
          {{ product.category.name }}
        </p>
        <h3 class="product-card__title">{{ product.name }}</h3>
        <p class="product-card__price">{{ priceLabel }}</p>
        <p v-if="product.stock > 0" class="product-card__stock text-muted text-sm">
          {{ product.has_variants ? 'Есть варианты' : `В наличии: ${product.stock} шт.` }}
        </p>
      </div>
    </NuxtLink>
    <template #footer>
      <p v-if="cartMessage" class="product-card__message text-destructive text-sm">
        {{ cartMessage }}
      </p>
      <div class="product-card__actions">
        <NuxtLink v-if="product.has_variants" :to="`/products/${product.id}`" class="product-card__btn-link">
          <UiButton size="sm" class="product-card__btn">
            Выбрать вариант
          </UiButton>
        </NuxtLink>
        <UiButton
          v-else
          size="sm"
          class="product-card__btn"
          :disabled="!canAdd"
          @click="handleAddToCart"
        >
          {{
            product.stock === 0
              ? 'Нет в наличии'
              : !canAdd
                ? 'Максимум в корзине'
                : 'В корзину'
          }}
        </UiButton>
        <FavoriteButton :product-id="product.id" size="sm" icon-only />
      </div>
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

  &__category {
    margin-bottom: 0.25rem;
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

  &__stock {
    margin-top: 0.25rem;
  }

  &__message {
    margin-bottom: 0.5rem;
  }

  &__actions {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
  }

  &__btn-link {
    flex: 1;
    min-width: 0;
  }

  &__btn {
    flex: 1;
    min-width: 0;
    width: 100%;
  }
}
</style>
