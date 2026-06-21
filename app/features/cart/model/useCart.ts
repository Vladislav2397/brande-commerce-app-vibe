import type { CartItem, Product } from '@shared/types'

export type CartActionResult = {
  success: boolean
  message?: string
}

export function useCart() {
  const cart = useCookie<CartItem[]>('cart', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
  })

  function getItemQuantity(productId: number): number {
    return cart.value.find((i) => i.productId === productId)?.quantity ?? 0
  }

  function addItem(item: Omit<CartItem, 'quantity'>, quantity = 1): CartActionResult {
    const existing = cart.value.find((i) => i.productId === item.productId)
    const currentQty = existing?.quantity ?? 0
    const maxStock = item.stock

    if (maxStock <= 0) {
      return { success: false, message: 'Товар отсутствует на складе' }
    }

    const newQty = Math.min(currentQty + quantity, maxStock)

    if (newQty <= currentQty) {
      return {
        success: false,
        message: `Доступно только ${maxStock} шт.`,
      }
    }

    if (existing) {
      existing.quantity = newQty
      existing.stock = maxStock
      existing.price = item.price
    } else {
      cart.value.push({ ...item, quantity: newQty })
    }

    return { success: true }
  }

  function removeItem(productId: number) {
    cart.value = cart.value.filter((i) => i.productId !== productId)
  }

  function updateQuantity(productId: number, quantity: number): CartActionResult {
    const item = cart.value.find((i) => i.productId === productId)
    if (!item) {
      return { success: false, message: 'Товар не найден в корзине' }
    }

    if (quantity <= 0) {
      removeItem(productId)
      return { success: true }
    }

    const clamped = Math.min(quantity, item.stock)

    if (clamped < quantity) {
      item.quantity = clamped
      return {
        success: false,
        message: `Доступно только ${item.stock} шт.`,
      }
    }

    item.quantity = clamped
    return { success: true }
  }

  function clearCart() {
    cart.value = []
  }

  /** Синхронизирует остатки и цены с актуальными данными каталога */
  async function syncStock() {
    if (cart.value.length === 0) return

    try {
      const productIds = [...new Set(cart.value.map((item) => item.productId))]
      const products = await Promise.all(
        productIds.map((id) =>
          $fetch<{ product: Product }>(`/api/products/${id}`).then((response) => response.product),
        ),
      )
      const productMap = new Map(products.map((p) => [p.id, p]))

      cart.value = cart.value
        .map((item) => {
          const product = productMap.get(item.productId)
          if (!product || product.stock <= 0) return null

          return {
            ...item,
            name: product.name,
            price: product.price,
            imageUrl: product.image_url,
            stock: product.stock,
            quantity: Math.min(item.quantity, product.stock),
          }
        })
        .filter((item): item is CartItem => item !== null)
    } catch {
      // оставляем корзину без изменений при ошибке сети
    }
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
    getItemQuantity,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    syncStock,
  }
}
