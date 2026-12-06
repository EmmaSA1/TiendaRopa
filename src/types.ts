export type Role = 'SUPER_ADMIN' | 'ALMACENISTA' | 'CONSULTA'

export interface User {
  id: string
  name: string
  email: string
  // Prototype only: the real backend will store a bcrypt hash, never plain text
  password: string
  role: Role
  active: boolean
  createdAt: string
}

export type CategoryId = 'carnes' | 'lacteos' | 'abarrotes' | 'verduras' | 'frutas'

export interface Category {
  id: CategoryId
  name: string
  emoji: string
  badge: string
  soft: string
}

export type Unit = 'kg' | 'lt' | 'pza' | 'caja' | 'paq'

export interface Product {
  id: string
  name: string
  categoryId: CategoryId
  unit: Unit
  minStock: number
  stock: number
  photo?: string
  description?: string
  createdAt: string
}

export type MovementType = 'IN' | 'OUT'

export interface Movement {
  id: string
  productId: string
  type: MovementType
  quantity: number
  reason: string
  lot?: string
  expiresAt?: string
  supplier?: string
  destination?: string
  notes?: string
  photo?: string
  userId: string
  createdAt: string
}

export type NewMovement = Omit<Movement, 'id' | 'userId' | 'createdAt'>
export type NewProduct = Omit<Product, 'id' | 'stock' | 'createdAt'>
export type NewUser = Omit<User, 'id' | 'createdAt' | 'active'>
