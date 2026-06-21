<script setup lang="ts">
import CheckoutForm from '@features/checkout/ui/CheckoutForm.vue'
import { useCart } from '@features/cart/model/useCart'
import UiButton from '@shared/ui/UiButton.vue'
import { usePageTitle } from '@shared/lib/usePageTitle'

definePageMeta({
  middleware: 'auth',
})

usePageTitle('Оформление заказа')

const { cart } = useCart()
const router = useRouter()
const orderSuccess = ref(false)
const orderId = ref<number | null>(null)

onMounted(() => {
  if (cart.value.length === 0 && !orderSuccess.value) {
    router.push('/cart')
  }
})

function onSuccess(id: number) {
  orderSuccess.value = true
  orderId.value = id
}
</script>

<template>
  <div class="container checkout-page">
    <h1 class="page-title">
      Оформление заказа
    </h1>

    <div v-if="orderSuccess" class="alert alert--success">
      Заказ #{{ orderId }} успешно оформлен! Спасибо за покупку.
      <div class="checkout-page__actions">
        <NuxtLink to="/orders">
          <UiButton>
            Мои заказы
          </UiButton>
        </NuxtLink>
        <NuxtLink to="/">
          <UiButton variant="outline">
            В каталог
          </UiButton>
        </NuxtLink>
      </div>
    </div>

    <CheckoutForm v-else @success="onSuccess" />
  </div>
</template>

<style scoped lang="scss">
.checkout-page {
  max-width: 600px;

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1rem;
  }
}
</style>
