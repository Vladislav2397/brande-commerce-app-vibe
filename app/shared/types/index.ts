export type UserRole = 'user' | 'admin'

export interface User {
  id: number
  email: string
  name: string
  role: UserRole
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  parent_id: number | null
  products_count?: number
}

export interface CategoryFormData {
  name: string
  slug?: string
  parent_id?: number | null
}

export interface ProductOptionValue {
  id: number
  value: string
}

export interface ProductOption {
  id: number
  name: string
  values: ProductOptionValue[]
}

export interface ProductVariant {
  id: number
  product_id: number
  sku?: string
  price: number
  stock: number
  image_url: string
  is_default: boolean
  option_values: string[]
  label: string
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  image_url: string
  stock: number
  category_id: number | null
  has_variants: boolean
  created_at: string
  updated_at: string
  category?: Category | null
  options?: ProductOption[]
  variants?: ProductVariant[]
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  variant_id?: number | null
  variant_label?: string
  quantity: number
  price_at_purchase: number
  product_name?: string
}

export interface Order {
  id: number
  user_id: number
  status: string
  total: number
  shipping_address: string
  created_at: string
  items?: OrderItem[]
  user_email?: string
  user_name?: string
}

export interface CartItem {
  productId: number
  variantId?: number
  variantLabel?: string
  name: string
  price: number
  imageUrl: string
  stock: number
  quantity: number
}

export interface PaginationMeta {
  offset: number
  limit: number
  total: number
}

export interface AdminAnalyticsSummary {
  usersCount: number
  productsCount: number
  ordersCount: number
  totalRevenue: number
  favoritesCount: number
  averageOrderValue: number
}

export interface AdminPopularProduct {
  id: number
  name: string
  image_url: string
  ordersQuantity: number
  favoritesCount: number
  revenue: number
}

export interface AdminOrdersByDay {
  date: string
  ordersCount: number
  revenue: number
}

export interface AdminOrdersByStatus {
  status: string
  count: number
}

export interface AdminAnalytics {
  summary: AdminAnalyticsSummary
  popularProducts: AdminPopularProduct[]
  ordersByDay: AdminOrdersByDay[]
  ordersByStatus: AdminOrdersByStatus[]
}

export interface PaginatedResponse<T> {
  pagination: PaginationMeta
  data: T
}

export interface ProductOptionInput {
  name: string
  values: string[]
}

export interface ProductVariantInput {
  optionValues: string[]
  price: number
  stock: number
  sku?: string
  image_url?: string
  is_default?: boolean
}

export interface ProductFormData {
  name: string
  description: string
  price: number
  image_url: string
  stock: number
  category_id?: number | null
  options?: ProductOptionInput[]
  variants?: ProductVariantInput[]
}

export interface ProductImportResult {
  created: number
  updated: number
  skipped: number
  errors: Array<{ row: number; message: string }>
}
