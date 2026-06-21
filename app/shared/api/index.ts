import type { User, Product, Order, CartItem, PaginationMeta, Category, ProductFormData, CategoryFormData, ProductImportResult } from '@shared/types'

export async function fetchMe(): Promise<{ user: User | null }> {
  return $fetch('/api/auth/me')
}

export async function login(email: string, password: string): Promise<{ user: User }> {
  return $fetch('/api/auth/login', { method: 'POST', body: { email, password } })
}

export async function register(name: string, email: string, password: string): Promise<{ user: User }> {
  return $fetch('/api/auth/register', { method: 'POST', body: { name, email, password } })
}

export async function logout(): Promise<void> {
  await $fetch('/api/auth/logout', { method: 'POST' })
}

export async function updateProfile(name: string): Promise<{ user: User }> {
  return $fetch('/api/auth/profile', { method: 'PUT', body: { name } })
}

export async function fetchCategories(): Promise<{ categories: Category[] }> {
  return $fetch('/api/categories')
}

export async function fetchAdminCategories(): Promise<{ categories: Category[] }> {
  return $fetch('/api/admin/categories')
}

export async function fetchAdminCategory(id: number): Promise<{ category: Category }> {
  return $fetch(`/api/admin/categories/${id}`)
}

export async function createCategory(data: CategoryFormData): Promise<{ category: Category }> {
  return $fetch('/api/admin/categories', { method: 'POST', body: data })
}

export async function updateCategory(id: number, data: CategoryFormData): Promise<{ category: Category }> {
  return $fetch(`/api/admin/categories/${id}`, { method: 'PUT', body: data })
}

export async function deleteCategory(id: number): Promise<void> {
  await $fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
}

export async function fetchProducts(params?: {
  offset?: number
  limit?: number
  categoryId?: number
  category?: string
}): Promise<{
  products: Product[]
  pagination: PaginationMeta
}> {
  return $fetch('/api/products', { query: params })
}

export async function fetchProduct(id: number): Promise<{ product: Product }> {
  return $fetch(`/api/products/${id}`)
}

export async function createProduct(data: ProductFormData): Promise<{ product: Product }> {
  return $fetch('/api/products', { method: 'POST', body: data })
}

export async function updateProduct(id: number, data: ProductFormData): Promise<{ product: Product }> {
  return $fetch(`/api/products/${id}`, { method: 'PUT', body: data })
}

export async function deleteProduct(id: number): Promise<void> {
  await $fetch(`/api/products/${id}`, { method: 'DELETE' })
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export async function exportAdminProducts(template = false): Promise<void> {
  const blob = await $fetch<Blob>('/api/admin/products/export', {
    query: template ? { template: '1' } : undefined,
    responseType: 'blob',
  })

  downloadBlob(blob, template ? 'products-template.xlsx' : 'products.xlsx')
}

export async function importAdminProducts(file: File): Promise<ProductImportResult> {
  const formData = new FormData()
  formData.append('file', file)

  return $fetch('/api/admin/products/import', {
    method: 'POST',
    body: formData,
  })
}

export async function fetchFavoriteIds(): Promise<{ productIds: number[] }> {
  return $fetch('/api/favorites/ids')
}

export async function fetchFavorites(): Promise<{ products: Product[] }> {
  return $fetch('/api/favorites')
}

export async function addFavorite(productId: number): Promise<{ success: boolean; productId: number }> {
  return $fetch('/api/favorites', { method: 'POST', body: { productId } })
}

export async function removeFavorite(productId: number): Promise<{ success: boolean; productId: number }> {
  return $fetch(`/api/favorites/${productId}`, { method: 'DELETE' })
}

export async function createOrder(
  shippingAddress: string,
  items: Array<{ productId: number; variantId?: number; quantity: number }>,
): Promise<{ order: Order }> {
  return $fetch('/api/orders', { method: 'POST', body: { shippingAddress, items } })
}

export async function fetchOrders(): Promise<{ orders: Order[] }> {
  return $fetch('/api/orders')
}

export async function fetchAdminOrders(): Promise<{ orders: Order[] }> {
  return $fetch('/api/admin/orders')
}

export async function updateAdminOrder(
  id: number,
  data: { status?: string; shippingAddress?: string },
): Promise<{ order: Order }> {
  return $fetch(`/api/admin/orders/${id}`, { method: 'PUT', body: data })
}

export async function updateOrderStatus(id: number, status: string): Promise<{ order: Order }> {
  return updateAdminOrder(id, { status })
}

export async function fetchUsers(): Promise<{ users: User[] }> {
  return $fetch('/api/admin/users')
}

export type { CartItem }
