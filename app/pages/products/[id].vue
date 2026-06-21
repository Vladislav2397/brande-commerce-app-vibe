<script setup lang="ts">
import type { ProductVariant } from '@shared/types'
import { formatPrice } from '@shared/lib/formatPrice'
import { useCart } from '@features/cart/model/useCart'
import ProductVariantPicker from '@features/product-variant/ui/ProductVariantPicker.vue'
import FavoriteButton from '@features/favorites/ui/FavoriteButton.vue'
import UiButton from '@shared/ui/UiButton.vue'
import UiCard from '@shared/ui/UiCard.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

const route = useRoute()
const productId = computed(() => Number(route.params.id))

const { data, pending, error } = await useFetch(`/api/products/${productId.value}`)
usePageTitle(computed(() => data.value?.product?.name ?? 'Товар'))

const { addItem, getItemQuantity } = useCart()
const cartMessage = ref('')
const selectedVariant = ref<ProductVariant | null>(null)

const product = computed(() => data.value?.product)

const displayPrice = computed(() => {
  if (selectedVariant.value) return selectedVariant.value.price
  return product.value?.price ?? 0
})

const displayStock = computed(() => {
  if (product.value?.has_variants) return selectedVariant.value?.stock ?? 0
  return product.value?.stock ?? 0
})

const displayImage = computed(() =>
  selectedVariant.value?.image_url || product.value?.image_url || '',
)

const inCart = computed(() => {
  if (!product.value) return 0
  return getItemQuantity(product.value.id, selectedVariant.value?.id)
})

const canAdd = computed(() => {
  if (!product.value) return false
  if (product.value.has_variants && !selectedVariant.value) return false
  return displayStock.value > 0 && inCart.value < displayStock.value
})

function handleAddToCart() {
  if (!product.value) return

  cartMessage.value = ''

  const result = addItem({
    productId: product.value.id,
    variantId: selectedVariant.value?.id,
    variantLabel: selectedVariant.value?.label,
    name: product.value.name,
    price: displayPrice.value,
    imageUrl: displayImage.value,
    stock: displayStock.value,
  })

  if (!result.success && result.message) {
    cartMessage.value = result.message
  }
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

    <div v-else-if="product" class="product-detail">
      <div class="product-detail__image">
        <img
          v-if="displayImage"
          :src="displayImage"
          :alt="product.name"
        >
        <div v-else class="product-detail__placeholder">
          Нет фото
        </div>
      </div>

      <UiCard class="product-detail__info">
        <nav v-if="product.category" class="product-detail__breadcrumb" aria-label="Категория">
          <NuxtLink to="/" class="product-detail__breadcrumb-link">
            Каталог
          </NuxtLink>
          <span class="product-detail__breadcrumb-sep">/</span>
          <NuxtLink
            :to="{ path: '/', query: { category: product.category.slug } }"
            class="product-detail__breadcrumb-link product-detail__breadcrumb-link--category"
          >
            {{ product.category.name }}
          </NuxtLink>
        </nav>
        <h1>{{ product.name }}</h1>
        <p class="product-detail__price">
          {{ formatPrice(displayPrice) }}
        </p>
        <p class="product-detail__description text-muted">
          {{ product.description }}
        </p>

        <ProductVariantPicker
          v-if="product.has_variants"
          :product="product"
          v-model="selectedVariant"
        />

        <p class="text-sm text-muted">
          В наличии: {{ displayStock }} шт.
          <span v-if="inCart > 0"> · В корзине: {{ inCart }}</span>
        </p>

        <p v-if="cartMessage" class="text-destructive text-sm">
          {{ cartMessage }}
        </p>

        <template #footer>
          <UiButton
            :disabled="!canAdd"
            @click="handleAddToCart"
          >
            {{
              displayStock === 0
                ? 'Нет в наличии'
                : product.has_variants && !selectedVariant
                  ? 'Выберите вариант'
                  : !canAdd
                    ? 'Максимум в корзине'
                    : 'Добавить в корзину'
            }}
          </UiButton>
          <FavoriteButton :product-id="product.id" />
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

  &__breadcrumb {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.375rem;
    margin-bottom: 0.75rem;
    font-size: 0.875rem;
  }

  &__breadcrumb-link {
    color: var(--muted-foreground);
    transition: color 0.15s;

    &:hover {
      color: var(--foreground);
      text-decoration: underline;
    }

    &--category {
      color: var(--foreground);
      font-weight: 500;
    }
  }

  &__breadcrumb-sep {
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
