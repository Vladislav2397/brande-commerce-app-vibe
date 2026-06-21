export type UserRole = 'user' | 'admin'

export interface User {
  id: number
  email: string
  role: UserRole
  created_at: string
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  image_url: string
  stock: number
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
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
}

export interface CartItem {
  productId: number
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

export interface PaginatedResponse<T> {
  pagination: PaginationMeta
  data: T
}
