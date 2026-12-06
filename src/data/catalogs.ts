import type { Category, CategoryId, Role, Unit } from '../types'

export const CATEGORIES: Category[] = [
  { id: 'carnes', name: 'Carnes', emoji: '🥩', badge: 'bg-red-100 text-red-700', soft: 'bg-red-50' },
  { id: 'lacteos', name: 'Lácteos', emoji: '🥛', badge: 'bg-sky-100 text-sky-700', soft: 'bg-sky-50' },
  { id: 'abarrotes', name: 'Abarrotes', emoji: '🥫', badge: 'bg-amber-100 text-amber-800', soft: 'bg-amber-50' },
  { id: 'verduras', name: 'Verduras', emoji: '🥦', badge: 'bg-green-100 text-green-700', soft: 'bg-green-50' },
  { id: 'frutas', name: 'Frutas', emoji: '🍎', badge: 'bg-orange-100 text-orange-700', soft: 'bg-orange-50' },
]

export const categoryById = (id: CategoryId): Category =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]

export const UNITS: { id: Unit; label: string }[] = [
  { id: 'kg', label: 'Kilogramos (kg)' },
  { id: 'lt', label: 'Litros (lt)' },
  { id: 'pza', label: 'Piezas (pza)' },
  { id: 'caja', label: 'Cajas' },
  { id: 'paq', label: 'Paquetes' },
]

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: 'Super Admin',
  ALMACENISTA: 'Almacenista',
  CONSULTA: 'Consulta',
}

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  SUPER_ADMIN: 'Control total: usuarios, productos y movimientos',
  ALMACENISTA: 'Registra productos, entradas y salidas',
  CONSULTA: 'Solo puede ver inventario e historial',
}

export const IN_REASONS = ['Compra a proveedor', 'Donación', 'Transferencia de otra unidad', 'Ajuste de inventario']
export const OUT_REASONS = ['Consumo comedor', 'Consumo hospitalización', 'Merma', 'Caducado', 'Transferencia a otra unidad', 'Ajuste de inventario']
