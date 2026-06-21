<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'
import { useCart } from '@features/cart/model/useCart'
import { formatPrice } from '@shared/lib/formatPrice'
import UiButton from '@shared/ui/UiButton.vue'
import UiCard from '@shared/ui/UiCard.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

usePageTitle('Корзина')

const { cart, total, itemCount, updateQuantity, removeItem, syncStock, cartItemKey } = useCart()
const { isAuthenticated } = useAuth()
const cartMessage = ref('')

onMounted(async () => {
  await syncStock()
})

function handleIncrease(productId: number, variantId: number | undefined, quantity: number, stock: number) {
  cartMessage.value = ''

  if (quantity >= stock) {
    cartMessage.value = `Доступно только ${stock} шт.`
    return
  }

  const result = updateQuantity(productId, quantity + 1, variantId)
  if (!result.success && result.message) {
    cartMessage.value = result.message
  }
}

function handleDecrease(productId: number, variantId: number | undefined, quantity: number) {
  cartMessage.value = ''
  updateQuantity(productId, quantity - 1, variantId)
}
</script>

<template>
  <div class="container">
    <h1 class="page-title">
      Корзина
      <span v-if="itemCount > 0" class="text-muted text-sm">({{ itemCount }} товаров)</span>
    </h1>

    <div v-if="cartMessage" class="alert alert--error">
      {{ cartMessage }}
    </div>

    <div v-if="cart.length === 0" class="empty-state">
      <p>Корзина пуста</p>
      <NuxtLink to="/">
        <UiButton variant="outline" class="cart-empty__btn">
          Перейти в каталог
        </UiButton>
      </NuxtLink>
    </div>

    <div v-else class="cart">
      <div class="cart__items">
        <UiCard
          v-for="item in cart"
          :key="cartItemKey(item.productId, item.variantId)"
          class="cart-item"
        >
          <div class="cart-item__inner">
            <img
              v-if="item.imageUrl"
              :src="item.imageUrl"
              :alt="item.name"
              class="cart-item__image"
            >
            <div class="cart-item__info">
              <NuxtLink :to="`/products/${item.productId}`" class="cart-item__name">
                {{ item.name }}
              </NuxtLink>
              <p v-if="item.variantLabel" class="cart-item__variant text-muted text-sm">
                {{ item.variantLabel }}
              </p>
              <p class="cart-item__price">
                {{ formatPrice(item.price) }}
              </p>
              <p class="cart-item__stock text-muted text-sm">
                Доступно: {{ item.stock }} шт.
              </p>
            </div>
            <div class="cart-item__controls">
              <UiButton
                variant="outline"
                size="sm"
                @click="handleDecrease(item.productId, item.variantId, item.quantity)"
              >
                −
              </UiButton>
              <span class="cart-item__qty">{{ item.quantity }}</span>
              <UiButton
                variant="outline"
                size="sm"
                :disabled="item.quantity >= item.stock"
                @click="handleIncrease(item.productId, item.variantId, item.quantity, item.stock)"
              >
                +
              </UiButton>
              <UiButton
                variant="ghost"
                size="sm"
                @click="removeItem(item.productId, item.variantId)"
              >
                Удалить
              </UiButton>
            </div>
            <p class="cart-item__subtotal">
              {{ formatPrice(item.price * item.quantity) }}
            </p>
          </div>
        </UiCard>
      </div>

      <UiCard class="cart__summary">
        <template #header>
          <h3>Итого</h3>
        </template>
        <p class="cart__total">
          {{ formatPrice(total) }}
        </p>
        <template #footer>
          <NuxtLink v-if="isAuthenticated" to="/checkout">
            <UiButton class="cart__checkout-btn">
              Оформить заказ
            </UiButton>
          </NuxtLink>
          <NuxtLink v-else to="/login">
            <UiButton class="cart__checkout-btn">
              Войти для оформления
            </UiButton>
          </NuxtLink>
        </template>
      </UiCard>
    </div>
  </div>
</template>

<style scoped lang="scss">
.cart-empty__btn {
  margin-top: 1rem;
}

.cart {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 2rem;
  align-items: start;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }

  &__items {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  &__total {
    font-size: 1.5rem;
    font-weight: 700;
  }

  &__checkout-btn {
    width: 100%;
  }
}

.cart-item {
  &__inner {
    display: grid;
    grid-template-columns: 80px 1fr auto auto;
    gap: 1rem;
    align-items: center;

    @media (max-width: 640px) {
      grid-template-columns: 60px 1fr;
    }
  }

  &__image {
    width: 80px;
    height: 80px;
    object-fit: cover;
    border-radius: var(--radius);
    background-color: var(--muted);
  }

  &__name {
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }
  }

  &__variant {
    margin-top: 0.125rem;
  }

  &__price {
    font-size: 0.875rem;
    color: var(--muted-foreground);
  }

  &__stock {
    margin-top: 0.125rem;
  }

  &__controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  &__qty {
    min-width: 1.5rem;
    text-align: center;
    font-weight: 500;
  }

  &__subtotal {
    font-weight: 600;
    text-align: right;
  }
}
</style>
