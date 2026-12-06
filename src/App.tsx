import type { ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/ui'
import { DashboardPage } from './pages/DashboardPage'
import { HistoryPage } from './pages/HistoryPage'
import { LoginPage } from './pages/LoginPage'
import { MovementPage } from './pages/MovementPage'
import { ProductsPage } from './pages/ProductsPage'
import { UsersPage } from './pages/UsersPage'
import { AppStoreProvider, useStore, type Permission } from './store/AppStore'

function RequireAuth({ children, permission }: { children: ReactNode; permission?: Permission }) {
  const { currentUser, can } = useStore()
  if (!currentUser) return <Navigate to="/login" replace />
  if (permission && !can(permission)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AppStoreProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth><Layout /></RequireAuth>}>
              <Route index element={<DashboardPage />} />
              <Route path="alimentos" element={<ProductsPage />} />
              <Route path="entradas" element={<RequireAuth permission="registerMovements"><MovementPage key="IN" type="IN" /></RequireAuth>} />
              <Route path="salidas" element={<RequireAuth permission="registerMovements"><MovementPage key="OUT" type="OUT" /></RequireAuth>} />
              <Route path="historial" element={<HistoryPage />} />
              <Route path="usuarios" element={<RequireAuth permission="manageUsers"><UsersPage /></RequireAuth>} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AppStoreProvider>
  )
}
