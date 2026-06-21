export type UserRole = 'user' | 'admin'

export interface User {
  id: number
  email: string
  name: string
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
  user_name?: string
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
