import type { CartItem } from '@shared/types'

export function useCart() {
  const cart = useCookie<CartItem[]>('cart', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
  })

  function addItem(item: Omit<CartItem, 'quantity'>, quantity = 1) {
    const existing = cart.value.find((i) => i.productId === item.productId)

    if (existing) {
      existing.quantity += quantity
    } else {
      cart.value.push({ ...item, quantity })
    }
  }

  function removeItem(productId: number) {
    cart.value = cart.value.filter((i) => i.productId !== productId)
  }

  function updateQuantity(productId: number, quantity: number) {
    const item = cart.value.find((i) => i.productId === productId)
    if (!item) return

    if (quantity <= 0) {
      removeItem(productId)
    } else {
      item.quantity = quantity
    }
  }

  function clearCart() {
    cart.value = []
  }

  const total = computed(() =>
    cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0),
  )

  const itemCount = computed(() =>
    cart.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  return {
    cart,
    total,
    itemCount,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  }
}
