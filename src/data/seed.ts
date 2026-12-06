import type { CategoryId, Movement, Product, Unit, User } from '../types'
import { uid } from '../utils/format'

export interface AppData {
  users: User[]
  products: Product[]
  movements: Movement[]
}

const daysAgo = (d: number, hour = 9): string => {
  const date = new Date()
  date.setDate(date.getDate() - d)
  date.setHours(hour, Math.floor(Math.random() * 60), 0, 0)
  return (date > new Date() ? new Date() : date).toISOString()
}

const daysAhead = (d: number): string => {
  const date = new Date()
  date.setDate(date.getDate() + d)
  return date.toISOString().slice(0, 10)
}

type SeedProduct = [name: string, cat: CategoryId, unit: Unit, min: number, inQty: number, outQty: number, expiresInDays: number]

const SEED_PRODUCTS: SeedProduct[] = [
  ['Pechuga de pollo', 'carnes', 'kg', 20, 60, 44, 4],
  ['Carne molida de res', 'carnes', 'kg', 15, 40, 18, 6],
  ['Filete de pescado', 'carnes', 'kg', 10, 25, 9, 3],
  ['Leche entera', 'lacteos', 'lt', 40, 120, 65, 9],
  ['Queso panela', 'lacteos', 'kg', 8, 15, 10, 12],
  ['Yogurt natural', 'lacteos', 'lt', 12, 30, 12, 2],
  ['Arroz', 'abarrotes', 'kg', 50, 150, 62, 240],
  ['Frijol negro', 'abarrotes', 'kg', 40, 100, 38, 300],
  ['Aceite vegetal', 'abarrotes', 'lt', 20, 48, 22, 365],
  ['Azúcar', 'abarrotes', 'kg', 25, 50, 31, 400],
  ['Jitomate', 'verduras', 'kg', 15, 45, 30, 5],
  ['Zanahoria', 'verduras', 'kg', 10, 30, 12, 10],
  ['Papa', 'verduras', 'kg', 20, 50, 21, 20],
  ['Manzana', 'frutas', 'kg', 15, 40, 18, 14],
  ['Plátano', 'frutas', 'kg', 15, 35, 24, 4],
]

export const createSeed = (): AppData => {
  const admin: User = {
    id: uid(),
    name: 'Administrador General',
    email: 'admin@issste.gob.mx',
    password: 'Admin123',
    role: 'SUPER_ADMIN',
    active: true,
    createdAt: daysAgo(30),
  }
  const storekeeper: User = {
    id: uid(),
    name: 'María López',
    email: 'almacen@issste.gob.mx',
    password: 'Almacen123',
    role: 'ALMACENISTA',
    active: true,
    createdAt: daysAgo(20),
  }
  const viewer: User = {
    id: uid(),
    name: 'Jorge Ramírez',
    email: 'consulta@issste.gob.mx',
    password: 'Consulta123',
    role: 'CONSULTA',
    active: true,
    createdAt: daysAgo(10),
  }

  const products: Product[] = []
  const movements: Movement[] = []

  SEED_PRODUCTS.forEach(([name, categoryId, unit, minStock, inQty, outQty, expiresIn], i) => {
    const product: Product = { id: uid(), name, categoryId, unit, minStock, stock: inQty - outQty, createdAt: daysAgo(14) }
    products.push(product)

    movements.push({
      id: uid(),
      productId: product.id,
      type: 'IN',
      quantity: inQty,
      reason: 'Compra a proveedor',
      supplier: i % 2 === 0 ? 'Distribuidora del Centro S.A.' : 'Abastos Hidalgo',
      lot: `L-${2400 + i}`,
      expiresAt: daysAhead(expiresIn),
      userId: storekeeper.id,
      createdAt: daysAgo(6 - (i % 7), 8),
    })

    // Split consumption into two exits, the latest one today for a few products
    const first = Math.round(outQty * 0.6)
    movements.push(
      {
        id: uid(),
        productId: product.id,
        type: 'OUT',
        quantity: first,
        reason: 'Consumo comedor',
        destination: 'Comedor general',
        userId: storekeeper.id,
        createdAt: daysAgo(3, 13),
      },
      {
        id: uid(),
        productId: product.id,
        type: 'OUT',
        quantity: outQty - first,
        reason: i % 5 === 0 ? 'Merma' : 'Consumo hospitalización',
        destination: i % 5 === 0 ? undefined : 'Hospitalización piso 2',
        userId: i % 3 === 0 ? admin.id : storekeeper.id,
        createdAt: daysAgo(i % 3 === 0 ? 0 : 1, 12),
      },
    )
  })

  movements.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return { users: [admin, storekeeper, viewer], products, movements }
}
