import type { CartItem, Product, ProductVariant } from '@shared/types'

export type CartActionResult = {
  success: boolean
  message?: string
}

export type CartItemKey = {
  productId: number
  variantId?: number
}

function cartItemKey(productId: number, variantId?: number) {
  return `${productId}:${variantId ?? 0}`
}

function matchesKey(item: CartItem, key: CartItemKey) {
  return item.productId === key.productId && (item.variantId ?? undefined) === (key.variantId ?? undefined)
}

export function useCart() {
  const cart = useCookie<CartItem[]>('cart', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
  })

  function getItemQuantity(productId: number, variantId?: number): number {
    return cart.value.find((i) => matchesKey(i, { productId, variantId }))?.quantity ?? 0
  }

  function addItem(item: Omit<CartItem, 'quantity'>, quantity = 1): CartActionResult {
    const existing = cart.value.find((i) => matchesKey(i, { productId: item.productId, variantId: item.variantId }))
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

  function removeItem(productId: number, variantId?: number) {
    cart.value = cart.value.filter((i) => !matchesKey(i, { productId, variantId }))
  }

  function updateQuantity(productId: number, quantity: number, variantId?: number): CartActionResult {
    const item = cart.value.find((i) => matchesKey(i, { productId, variantId }))
    if (!item) {
      return { success: false, message: 'Товар не найден в корзине' }
    }

    if (quantity <= 0) {
      removeItem(productId, variantId)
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
          if (!product) return null

          if (product.has_variants && item.variantId) {
            const variant = product.variants?.find((v) => v.id === item.variantId)
            if (!variant || variant.stock <= 0) return null

            return {
              ...item,
              name: product.name,
              price: variant.price,
              imageUrl: variant.image_url || product.image_url,
              stock: variant.stock,
              variantLabel: variant.label,
              quantity: Math.min(item.quantity, variant.stock),
            }
          }

          if (product.has_variants && !item.variantId) {
            return null
          }

          if (product.stock <= 0) return null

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
    cartItemKey,
  }
}

export function findMatchingVariant(
  variants: ProductVariant[],
  selectedValues: string[],
): ProductVariant | undefined {
  return variants.find((variant) =>
    variant.option_values.every((value, index) => value === selectedValues[index]),
  )
}
