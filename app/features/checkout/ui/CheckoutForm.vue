<script setup lang="ts">
import { useCart } from '@features/cart/model/useCart'
import { createOrder } from '@shared/api'
import { formatPrice } from '@shared/lib/formatPrice'
import UiButton from '@shared/ui/UiButton.vue'
import UiLabel from '@shared/ui/UiLabel.vue'
import UiTextarea from '@shared/ui/UiTextarea.vue'
import UiCard from '@shared/ui/UiCard.vue'

const emit = defineEmits<{
  success: [orderId: number]
}>()

const { cart, total, clearCart, syncStock } = useCart()
const shippingAddress = ref('')
const error = ref('')
const loading = ref(false)

onMounted(async () => {
  await syncStock()
})

async function onSubmit() {
  if (!shippingAddress.value.trim()) {
    error.value = 'Укажите адрес доставки'
    return
  }

  await syncStock()

  if (cart.value.length === 0) {
    error.value = 'Корзина пуста'
    return
  }

  error.value = ''
  loading.value = true

  try {
    const { order } = await createOrder(
      shippingAddress.value,
      cart.value.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
    )

    clearCart()
    emit('success', order.id)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string } }
    error.value = err.data?.message || 'Ошибка оформления заказа'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <template #header>
      <h3>Оформление заказа</h3>
    </template>

    <div v-if="error" class="alert alert--error">
      {{ error }}
    </div>

    <p class="checkout-total">
      Итого: <strong>{{ formatPrice(total) }}</strong>
    </p>

    <form @submit.prevent="onSubmit">
      <div class="form-group">
        <UiLabel html-for="shipping-address">Адрес доставки</UiLabel>
        <UiTextarea
          id="shipping-address"
          v-model="shippingAddress"
          placeholder="Город, улица, дом, квартира"
          :rows="3"
          required
        />
      </div>

      <div class="form-actions">
        <UiButton type="submit" :loading="loading">
          Подтвердить заказ
        </UiButton>
      </div>
    </form>
  </UiCard>
</template>

<style scoped lang="scss">
.checkout-total {
  margin-bottom: 1.5rem;
  font-size: 1.125rem;
}
</style>
