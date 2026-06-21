export type UserRole = 'user' | 'admin'

export interface User {
  id: number
  email: string
  role: UserRole
  created_at: string
}
