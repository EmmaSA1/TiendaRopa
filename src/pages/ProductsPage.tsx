import { ArrowDownToLine, ArrowUpFromLine, Pencil, Plus, Search, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductForm } from '../components/ProductForm'
import { CategoryBadge, EmptyState, Modal, PageHeader, ProductImage, StockBadge, useToast } from '../components/ui'
import { CATEGORIES } from '../data/catalogs'
import { useStore } from '../store/AppStore'
import type { CategoryId, Product } from '../types'
import { formatDateTime, formatQty, normalize } from '../utils/format'

type StockFilter = 'all' | 'low'

function ProductDetail({ product, onEdit }: { product: Product; onEdit: () => void }) {
  const { movements, users, can } = useStore()
  const history = movements.filter((m) => m.productId === product.id).slice(0, 8)
  const userName = (id: string) => users.find((u) => u.id === id)?.name ?? '—'

  return (
    <div className="space-y-5">
      <ProductImage product={product} className="h-52 w-full rounded-2xl text-[1.6rem]" />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CategoryBadge categoryId={product.categoryId} />
          <h3 className="mt-1.5 text-xl font-bold">{product.name}</h3>
          {product.description && <p className="mt-1 text-sm text-stone-500">{product.description}</p>}
        </div>
        <StockBadge product={product} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-stone-50 p-4">
          <p className="text-xs text-stone-500">Existencia actual</p>
          <p className="text-2xl font-bold tabular-nums">{formatQty(product.stock)} <span className="text-base font-medium text-stone-500">{product.unit}</span></p>
        </div>
        <div className="rounded-2xl bg-stone-50 p-4">
          <p className="text-xs text-stone-500">Stock mínimo</p>
          <p className="text-2xl font-bold tabular-nums">{formatQty(product.minStock)} <span className="text-base font-medium text-stone-500">{product.unit}</span></p>
        </div>
      </div>

      {can('registerMovements') && (
        <div className="grid grid-cols-2 gap-3">
          <Link to={`/entradas?producto=${product.id}`} className="btn-secondary"><ArrowDownToLine size={18} /> Entrada</Link>
          <Link to={`/salidas?producto=${product.id}`} className="btn-primary"><ArrowUpFromLine size={18} /> Salida</Link>
        </div>
      )}

      <div>
        <h4 className="mb-2 font-semibold">Movimientos recientes</h4>
        {history.length === 0 ? (
          <p className="text-sm text-stone-500">Sin movimientos todavía.</p>
        ) : (
          <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200">
            {history.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{m.reason}</p>
                  <p className="truncate text-xs text-stone-500">{userName(m.userId)} · {formatDateTime(m.createdAt)}</p>
                </div>
                <span className={`font-semibold tabular-nums ${m.type === 'IN' ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {m.type === 'IN' ? '+' : '−'}{formatQty(m.quantity)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {can('manageProducts') && (
        <button onClick={onEdit} className="btn-secondary w-full"><Pencil size={16} /> Editar alimento</button>
      )}
    </div>
  )
}

export function ProductsPage() {
  const { products, can, addProduct, updateProduct } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [stockFilter, setStockFilter] = useState<StockFilter>('all')
  const [creating, setCreating] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)

  const category = (params.get('categoria') as CategoryId | null) ?? null
  const setCategory = (id: CategoryId | null) => setParams(id ? { categoria: id } : {}, { replace: true })
  const selected = products.find((p) => p.id === selectedId) ?? null

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return products
      .filter((p) => !category || p.categoryId === category)
      .filter((p) => stockFilter === 'all' || p.stock <= p.minStock)
      .filter((p) => !q || normalize(p.name).includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  }, [products, category, stockFilter, query])

  const closeDetail = () => { setSelectedId(null); setEditing(false) }

  return (
    <div>
      <PageHeader
        title="Alimentos"
        subtitle={`${products.length} productos en el catálogo`}
        action={can('manageProducts') && (
          <button onClick={() => setCreating(true)} className="btn-primary"><Plus size={18} /> Nuevo alimento</button>
        )}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
          <input className="input pl-10" placeholder="Buscar alimento…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="flex rounded-xl border border-stone-300 bg-white p-1 text-sm font-medium">
          {(['all', 'low'] as const).map((f) => (
            <button key={f} onClick={() => setStockFilter(f)} className={`flex-1 rounded-lg px-4 py-1.5 transition ${stockFilter === f ? 'bg-guinda-800 text-white' : 'text-stone-600'}`}>
              {f === 'all' ? 'Todos' : 'Stock bajo'}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button onClick={() => setCategory(null)} className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${!category ? 'border-guinda-800 bg-guinda-800 text-white' : 'border-stone-300 bg-white text-stone-600'}`}>
          Todas
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setCategory(c.id)} className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${category === c.id ? 'border-guinda-800 bg-guinda-800 text-white' : 'border-stone-300 bg-white text-stone-600'}`}>
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card"><EmptyState icon={<SearchX size={28} />} title="Sin resultados" text="Prueba con otro nombre o cambia los filtros." /></div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => setSelectedId(p.id)} className="card group overflow-hidden text-left transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="relative">
                <ProductImage product={p} className="aspect-[4/3] w-full" />
                <div className="absolute top-2 left-2"><StockBadge product={p} /></div>
              </div>
              <div className="p-3">
                <p className="truncate font-semibold">{p.name}</p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <p className={`text-lg font-bold tabular-nums ${p.stock <= p.minStock ? 'text-red-700' : 'text-stone-900'}`}>
                    {formatQty(p.stock)} <span className="text-sm font-medium text-stone-500">{p.unit}</span>
                  </p>
                  <p className="text-xs text-stone-400">mín. {formatQty(p.minStock)}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Nuevo alimento">
        <ProductForm
          onCancel={() => setCreating(false)}
          onSubmit={(data) => {
            const product = addProduct(data)
            setCreating(false)
            toast(`${product.name} registrado. Ahora registra su primera entrada.`)
          }}
        />
      </Modal>

      <Modal open={!!selected} onClose={closeDetail} title={editing ? 'Editar alimento' : 'Detalle del alimento'}>
        {selected && (editing ? (
          <ProductForm
            initial={selected}
            onCancel={() => setEditing(false)}
            onSubmit={(data) => {
              updateProduct(selected.id, data)
              setEditing(false)
              toast('Cambios guardados')
            }}
          />
        ) : (
          <ProductDetail product={selected} onEdit={() => setEditing(true)} />
        ))}
      </Modal>
    </div>
  )
}
