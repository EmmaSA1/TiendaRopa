import { ArrowDownToLine, ArrowUpFromLine, History, LayoutDashboard, LogOut, Package, RotateCcw, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ROLE_LABELS } from '../data/catalogs'
import { useStore, type Permission } from '../store/AppStore'

interface NavItem {
  to: string
  label: string
  short: string
  icon: typeof Package
  permission?: Permission
}

const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', short: 'Inicio', icon: LayoutDashboard },
  { to: '/alimentos', label: 'Alimentos', short: 'Alimentos', icon: Package },
  { to: '/entradas', label: 'Registrar entrada', short: 'Entrada', icon: ArrowDownToLine, permission: 'registerMovements' },
  { to: '/salidas', label: 'Registrar salida', short: 'Salida', icon: ArrowUpFromLine, permission: 'registerMovements' },
  { to: '/historial', label: 'Historial', short: 'Historial', icon: History },
  { to: '/usuarios', label: 'Usuarios', short: 'Usuarios', icon: Users, permission: 'manageUsers' },
]

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/favicon.svg" alt="" className="h-9 w-9" />
      <div className="leading-tight">
        <p className={`text-[15px] font-bold ${light ? 'text-white' : 'text-stone-900'}`}>Inventario</p>
        <p className={`text-[11px] font-medium tracking-wide uppercase ${light ? 'text-gold-400' : 'text-gold-600'}`}>ISSSTE · Alimentos</p>
      </div>
    </div>
  )
}

export function Layout() {
  const { currentUser, can, logout, resetDemo } = useStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  if (!currentUser) return null
  const items = NAV.filter((n) => !n.permission || can(n.permission))
  const mobileItems = items.filter((n) => n.to !== '/usuarios')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleReset = () => {
    if (confirm('¿Restablecer los datos de demostración? Se perderán los cambios hechos en este navegador.')) {
      resetDemo()
      navigate('/login')
    }
  }

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-guinda-800 px-4 py-6 lg:flex">
        <div className="px-2"><Logo light /></div>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-white text-guinda-800 shadow-sm' : 'text-guinda-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-2xl bg-white/10 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-guinda-900">{initials(currentUser.name)}</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{currentUser.name}</p>
              <p className="text-xs text-gold-400">{ROLE_LABELS[currentUser.role]}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={handleLogout} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 py-2 text-xs font-medium text-white hover:bg-white/20">
              <LogOut size={14} /> Salir
            </button>
            <button onClick={handleReset} title="Restablecer demo" className="rounded-lg bg-white/10 px-2.5 text-white hover:bg-white/20" aria-label="Restablecer demo">
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="relative" ref={menuRef}>
          <button onClick={() => setMenuOpen((o) => !o)} className="flex h-10 w-10 items-center justify-center rounded-full bg-guinda-800 text-sm font-bold text-white" aria-label="Menú de usuario">
            {initials(currentUser.name)}
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
              <div className="border-b border-stone-100 px-4 py-3">
                <p className="truncate font-semibold">{currentUser.name}</p>
                <p className="truncate text-xs text-stone-500">{currentUser.email}</p>
                <span className="mt-1.5 inline-block rounded-full bg-gold-100 px-2 py-0.5 text-xs font-medium text-gold-600">{ROLE_LABELS[currentUser.role]}</span>
              </div>
              {can('manageUsers') && (
                <button onClick={() => { setMenuOpen(false); navigate('/usuarios') }} className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-stone-50">
                  <Users size={18} /> Usuarios
                </button>
              )}
              <button onClick={handleReset} className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-stone-50">
                <RotateCcw size={18} /> Restablecer demo
              </button>
              <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50">
                <LogOut size={18} /> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:py-10">
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white lg:hidden">
        <div className="mx-auto flex max-w-lg">
          {mobileItems.map(({ to, short, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${isActive ? 'text-guinda-800' : 'text-stone-500'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`rounded-full px-4 py-1 transition ${isActive ? 'bg-guinda-100' : ''}`}><Icon size={20} /></span>
                  {short}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
