import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createSeed, type AppData } from '../data/seed'
import type { Movement, NewMovement, NewProduct, NewUser, Product, Role, User } from '../types'
import { uid } from '../utils/format'

// Prototype persistence: everything lives in localStorage until the backend exists
const DATA_KEY = 'issste-inventory-data-v1'
const SESSION_KEY = 'issste-inventory-session-v1'

type Result = { ok: true } | { ok: false; error: string }

export type Permission = 'manageUsers' | 'manageProducts' | 'registerMovements'

const PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: ['manageUsers', 'manageProducts', 'registerMovements'],
  ALMACENISTA: ['manageProducts', 'registerMovements'],
  CONSULTA: [],
}

interface AppStore extends AppData {
  currentUser: User | null
  can: (permission: Permission) => boolean
  login: (email: string, password: string) => Result
  logout: () => void
  addUser: (input: NewUser) => Result
  updateUser: (id: string, changes: Partial<Omit<User, 'id'>>) => Result
  addProduct: (input: NewProduct) => Product
  updateProduct: (id: string, changes: Partial<NewProduct>) => void
  registerMovement: (input: NewMovement) => Result
  resetDemo: () => void
}

const StoreContext = createContext<AppStore | null>(null)

const loadData = (): AppData => {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (raw) return JSON.parse(raw) as AppData
  } catch {
    // Corrupted or unavailable storage: fall back to demo data
  }
  return createSeed()
}

const loadSession = (): string | null => {
  try {
    return sessionStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData)
  const [sessionId, setSessionId] = useState<string | null>(loadSession)

  useEffect(() => {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data))
    } catch {
      console.warn('Almacenamiento local lleno: las fotos más recientes podrían no guardarse')
    }
  }, [data])

  useEffect(() => {
    try {
      if (sessionId) sessionStorage.setItem(SESSION_KEY, sessionId)
      else sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Session storage not available
    }
  }, [sessionId])

  const currentUser = useMemo(
    () => data.users.find((u) => u.id === sessionId && u.active) ?? null,
    [data.users, sessionId],
  )

  const can = useCallback(
    (permission: Permission) => !!currentUser && PERMISSIONS[currentUser.role].includes(permission),
    [currentUser],
  )

  const login = useCallback(
    (email: string, password: string): Result => {
      const user = data.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      if (!user || user.password !== password) return { ok: false, error: 'Correo o contraseña incorrectos' }
      if (!user.active) return { ok: false, error: 'Tu cuenta está desactivada. Contacta al administrador.' }
      setSessionId(user.id)
      return { ok: true }
    },
    [data.users],
  )

  const logout = useCallback(() => setSessionId(null), [])

  const addUser = useCallback(
    (input: NewUser): Result => {
      if (!can('manageUsers')) return { ok: false, error: 'No tienes permiso para crear usuarios' }
      if (data.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase()))
        return { ok: false, error: 'Ya existe un usuario con ese correo' }
      const user: User = { ...input, id: uid(), active: true, createdAt: new Date().toISOString() }
      setData((d) => ({ ...d, users: [...d.users, user] }))
      return { ok: true }
    },
    [can, data.users],
  )

  const updateUser = useCallback(
    (id: string, changes: Partial<Omit<User, 'id'>>): Result => {
      if (!can('manageUsers')) return { ok: false, error: 'No tienes permiso para editar usuarios' }
      if (id === currentUser?.id && (changes.active === false || (changes.role && changes.role !== 'SUPER_ADMIN')))
        return { ok: false, error: 'No puedes desactivar ni cambiar el rol de tu propia cuenta' }
      setData((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, ...changes } : u)) }))
      return { ok: true }
    },
    [can, currentUser],
  )

  const addProduct = useCallback((input: NewProduct): Product => {
    const product: Product = { ...input, id: uid(), stock: 0, createdAt: new Date().toISOString() }
    setData((d) => ({ ...d, products: [product, ...d.products] }))
    return product
  }, [])

  const updateProduct = useCallback((id: string, changes: Partial<NewProduct>) => {
    setData((d) => ({ ...d, products: d.products.map((p) => (p.id === id ? { ...p, ...changes } : p)) }))
  }, [])

  const registerMovement = useCallback(
    (input: NewMovement): Result => {
      if (!currentUser || !can('registerMovements')) return { ok: false, error: 'No tienes permiso para registrar movimientos' }
      const product = data.products.find((p) => p.id === input.productId)
      if (!product) return { ok: false, error: 'Producto no encontrado' }
      if (!(input.quantity > 0)) return { ok: false, error: 'La cantidad debe ser mayor a 0' }
      if (input.type === 'OUT' && input.quantity > product.stock)
        return { ok: false, error: `Stock insuficiente. Disponible: ${product.stock} ${product.unit}` }

      const movement: Movement = { ...input, id: uid(), userId: currentUser.id, createdAt: new Date().toISOString() }
      const delta = input.type === 'IN' ? input.quantity : -input.quantity
      // Movement and stock update are applied together, mirroring the backend transaction
      setData((d) => ({
        ...d,
        movements: [movement, ...d.movements],
        products: d.products.map((p) => (p.id === product.id ? { ...p, stock: +(p.stock + delta).toFixed(3) } : p)),
      }))
      return { ok: true }
    },
    [can, currentUser, data.products],
  )

  const resetDemo = useCallback(() => {
    setData(createSeed())
    setSessionId(null)
  }, [])

  const value: AppStore = {
    ...data,
    currentUser,
    can,
    login,
    logout,
    addUser,
    updateUser,
    addProduct,
    updateProduct,
    registerMovement,
    resetDemo,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = (): AppStore => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside AppStoreProvider')
  return ctx
}
