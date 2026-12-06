import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, CalendarClock, Package } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, categoryById } from '../data/catalogs'
import { useStore } from '../store/AppStore'
import { daysUntil, formatDate, formatDateTime, formatQty, isToday } from '../utils/format'
import { EmptyState, PageHeader, ProductImage } from '../components/ui'

function StatCard({ label, value, icon, tone }: { label: string; value: number; icon: ReactNode; tone: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className={`mb-3 inline-flex rounded-xl p-2.5 ${tone}`}>{icon}</div>
      <p className="text-2xl font-bold tabular-nums sm:text-3xl">{value}</p>
      <p className="text-sm text-stone-500">{label}</p>
    </div>
  )
}

export function DashboardPage() {
  const { products, movements, users, currentUser, can } = useStore()

  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users])

  const lowStock = products.filter((p) => p.stock <= p.minStock).sort((a, b) => a.stock / (a.minStock || 1) - b.stock / (b.minStock || 1))
  const todayIn = movements.filter((m) => m.type === 'IN' && isToday(m.createdAt)).length
  const todayOut = movements.filter((m) => m.type === 'OUT' && isToday(m.createdAt)).length

  // Latest lot per product with an expiration date within 7 days
  const expiring = useMemo(() => {
    const seen = new Set<string>()
    return movements
      .filter((m) => m.type === 'IN' && m.expiresAt)
      .filter((m) => (seen.has(m.productId) ? false : (seen.add(m.productId), true)))
      .map((m) => ({ movement: m, product: productById.get(m.productId), days: daysUntil(m.expiresAt!) }))
      .filter((x) => x.product && x.product.stock > 0 && x.days <= 7)
      .sort((a, b) => a.days - b.days)
  }, [movements, productById])

  const byCategory = CATEGORIES.map((c) => {
    const items = products.filter((p) => p.categoryId === c.id)
    return { category: c, count: items.length, low: items.filter((p) => p.stock <= p.minStock).length, units: items }
  })

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}, ${currentUser?.name.split(' ')[0]}`}
        subtitle={new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        action={can('registerMovements') && (
          <div className="hidden gap-2 sm:flex">
            <Link to="/entradas" className="btn-secondary"><ArrowDownToLine size={18} /> Entrada</Link>
            <Link to="/salidas" className="btn-primary"><ArrowUpFromLine size={18} /> Salida</Link>
          </div>
        )}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Alimentos registrados" value={products.length} icon={<Package size={20} />} tone="bg-guinda-100 text-guinda-800" />
        <StatCard label="Con stock bajo" value={lowStock.length} icon={<AlertTriangle size={20} />} tone="bg-red-100 text-red-700" />
        <StatCard label="Entradas hoy" value={todayIn} icon={<ArrowDownToLine size={20} />} tone="bg-emerald-100 text-emerald-700" />
        <StatCard label="Salidas hoy" value={todayOut} icon={<ArrowUpFromLine size={20} />} tone="bg-amber-100 text-amber-700" />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Existencias por categoría</h2>
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
          {byCategory.map(({ category, count, low, units }) => (
            <Link key={category.id} to={`/alimentos?categoria=${category.id}`} className="card min-w-44 shrink-0 snap-start p-4 transition hover:border-guinda-200 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl ${category.soft}`}>{category.emoji}</span>
                {low > 0 && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">{low} bajo</span>}
              </div>
              <p className="mt-3 font-semibold">{category.name}</p>
              <p className="text-sm text-stone-500">{count} productos</p>
              <div className="mt-2 space-y-0.5 text-xs text-stone-500">
                {units.slice(0, 3).map((p) => (
                  <p key={p.id} className="flex justify-between gap-2"><span className="truncate">{p.name}</span><span className="font-medium text-stone-700 tabular-nums">{formatQty(p.stock)} {p.unit}</span></p>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-stone-100 px-5 py-4">
            <AlertTriangle size={18} className="text-red-600" />
            <h2 className="font-semibold">Alertas de stock bajo</h2>
          </div>
          {lowStock.length === 0 ? (
            <EmptyState icon={<Package size={28} />} title="Todo en orden" text="Ningún alimento está por debajo de su stock mínimo." />
          ) : (
            <ul className="divide-y divide-stone-100">
              {lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductImage product={p} className="h-11 w-11 shrink-0 rounded-xl text-[0.55rem]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
                      <div className="h-full rounded-full bg-red-500" style={{ width: `${Math.min(100, (p.stock / (p.minStock || 1)) * 100)}%` }} />
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-red-700 tabular-nums">{formatQty(p.stock)} {p.unit}</p>
                    <p className="text-xs text-stone-500">mín. {formatQty(p.minStock)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-stone-100 px-5 py-4">
            <CalendarClock size={18} className="text-amber-600" />
            <h2 className="font-semibold">Próximos a caducar <span className="font-normal text-stone-400">(7 días)</span></h2>
          </div>
          {expiring.length === 0 ? (
            <EmptyState icon={<CalendarClock size={28} />} title="Sin caducidades próximas" />
          ) : (
            <ul className="divide-y divide-stone-100">
              {expiring.slice(0, 6).map(({ movement, product, days }) => (
                <li key={movement.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductImage product={product!} className="h-11 w-11 shrink-0 rounded-xl text-[0.55rem]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{product!.name}</p>
                    <p className="text-xs text-stone-500">Lote {movement.lot ?? '—'} · {formatDate(movement.expiresAt!)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${days <= 0 ? 'bg-stone-800 text-white' : days <= 3 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                    {days < 0 ? 'Caducado' : days === 0 ? 'Hoy' : `${days} días`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <h2 className="font-semibold">Últimos movimientos</h2>
          <Link to="/historial" className="text-sm font-medium text-guinda-700 hover:underline">Ver todo</Link>
        </div>
        <ul className="divide-y divide-stone-100">
          {movements.slice(0, 6).map((m) => {
            const p = productById.get(m.productId)
            if (!p) return null
            return (
              <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${m.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {m.type === 'IN' ? <ArrowDownToLine size={16} /> : <ArrowUpFromLine size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name} <span className="text-xs font-normal text-stone-400">{categoryById(p.categoryId).emoji}</span></p>
                  <p className="truncate text-xs text-stone-500">{m.reason} · {userById.get(m.userId)?.name ?? '—'} · {formatDateTime(m.createdAt)}</p>
                </div>
                <p className={`font-semibold tabular-nums ${m.type === 'IN' ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {m.type === 'IN' ? '+' : '−'}{formatQty(m.quantity)} {p.unit}
                </p>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
