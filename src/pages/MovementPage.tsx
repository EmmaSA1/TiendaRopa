git commit -m "first commit"
import { ArrowDownToLine, ArrowUpFromLine, ChevronRight, Search } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PhotoPicker } from '../components/PhotoPicker'
import { CategoryBadge, Modal, PageHeader, ProductImage, useToast } from '../components/ui'
import { IN_REASONS, OUT_REASONS } from '../data/catalogs'
import { useStore } from '../store/AppStore'
import type { MovementType, Product } from '../types'
import { formatDateTime, formatQty, normalize } from '../utils/format'

function ProductPicker({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (p: Product) => void }) {
  const { products } = useStore()
  const [query, setQuery] = useState('')
  const list = useMemo(() => {
    const q = normalize(query.trim())
    return products.filter((p) => !q || normalize(p.name).includes(q)).sort((a, b) => a.name.localeCompare(b.name, 'es'))
  }, [products, query])

  return (
    <Modal open={open} onClose={onClose} title="Elegir alimento">
      <div className="relative mb-3">
        <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
        <input className="input pl-10" placeholder="Buscar…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
      </div>
      <ul className="divide-y divide-stone-100">
        {list.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => { onSelect(p); onClose(); setQuery('') }} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-stone-50">
              <ProductImage product={p} className="h-11 w-11 shrink-0 rounded-xl text-[0.55rem]" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.name}</p>
                <CategoryBadge categoryId={p.categoryId} />
              </div>
              <span className="text-sm font-semibold text-stone-600 tabular-nums">{formatQty(p.stock)} {p.unit}</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="py-8 text-center text-sm text-stone-500">Sin resultados</li>}
      </ul>
    </Modal>
  )
}

export function MovementPage({ type }: { type: MovementType }) {
  const { products, movements, registerMovement } = useStore()
  const toast = useToast()
  const [params] = useSearchParams()
  const isIn = type === 'IN'
  const reasons = isIn ? IN_REASONS : OUT_REASONS

  const [productId, setProductId] = useState<string | null>(params.get('producto'))
  const [pickerOpen, setPickerOpen] = useState(false)
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState(reasons[0])
  const [lot, setLot] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [supplier, setSupplier] = useState('')
  const [destination, setDestination] = useState('')
  const [notes, setNotes] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [error, setError] = useState('')

  const product = products.find((p) => p.id === productId) ?? null
  const qty = Number(quantity)
  const resulting = product && qty > 0 ? product.stock + (isIn ? qty : -qty) : null
  const recent = movements.filter((m) => m.type === type).slice(0, 5)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!product) return setError('Selecciona un alimento')
    if (!(qty > 0)) return setError('Escribe una cantidad mayor a 0')
    if (isIn && expiresAt && expiresAt < new Date().toISOString().slice(0, 10)) return setError('La fecha de caducidad ya pasó')

    const result = registerMovement({
      productId: product.id,
      type,
      quantity: qty,
      reason,
      lot: isIn ? lot.trim() || undefined : undefined,
      expiresAt: isIn ? expiresAt || undefined : undefined,
      supplier: isIn ? supplier.trim() || undefined : undefined,
      destination: !isIn ? destination.trim() || undefined : undefined,
      notes: notes.trim() || undefined,
      photo,
    })
    if (!result.ok) return setError(result.error)

    toast(`${isIn ? 'Entrada' : 'Salida'} registrada: ${formatQty(qty)} ${product.unit} de ${product.name}`)
    setQuantity(''); setLot(''); setExpiresAt(''); setNotes(''); setPhoto(undefined); setError('')
  }

  const accent = isIn ? 'text-emerald-700 bg-emerald-100' : 'text-amber-700 bg-amber-100'

  return (
    <div>
      <PageHeader
        title={isIn ? 'Registrar entrada' : 'Registrar salida'}
        subtitle={isIn ? 'Alimentos que llegan al almacén' : 'Alimentos que salen del almacén'}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-6">
          <div>
            <span className="label">Alimento</span>
            <button type="button" onClick={() => setPickerOpen(true)} className="flex w-full items-center gap-3 rounded-2xl border border-stone-300 bg-white p-3 text-left transition hover:border-guinda-600">
              {product ? (
                <>
                  <ProductImage product={product} className="h-14 w-14 shrink-0 rounded-xl text-[0.7rem]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{product.name}</p>
                    <p className="text-sm text-stone-500">Disponible: <span className="font-semibold text-stone-800 tabular-nums">{formatQty(product.stock)} {product.unit}</span></p>
                  </div>
                </>
              ) : (
                <>
                  <span className={`flex h-14 w-14 items-center justify-center rounded-xl ${accent}`}>{isIn ? <ArrowDownToLine /> : <ArrowUpFromLine />}</span>
                  <p className="flex-1 font-medium text-stone-500">Toca para elegir un alimento</p>
                </>
              )}
              <ChevronRight className="text-stone-400" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="m-qty">Cantidad {product && <span className="font-normal text-stone-400">({product.unit})</span>}</label>
              <input id="m-qty" className="input text-lg font-semibold" type="number" inputMode="decimal" min={0} step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" />
              {resulting !== null && (
                <p className={`mt-1.5 text-sm ${resulting < 0 ? 'text-red-600' : 'text-stone-500'}`}>
                  {resulting < 0 ? 'Supera la existencia disponible' : `Quedarán ${formatQty(resulting)} ${product!.unit}`}
                </p>
              )}
            </div>
            <div>
              <label className="label" htmlFor="m-reason">Motivo</label>
              <select id="m-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
                {reasons.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>

          {isIn ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="m-lot">Lote</label>
                <input id="m-lot" className="input" value={lot} onChange={(e) => setLot(e.target.value)} placeholder="L-0001" maxLength={30} />
              </div>
              <div>
                <label className="label" htmlFor="m-exp">Caducidad</label>
                <input id="m-exp" className="input" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="m-sup">Proveedor</label>
                <input id="m-sup" className="input" value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Nombre" maxLength={80} />
              </div>
            </div>
          ) : (
            <div>
              <label className="label" htmlFor="m-dest">Destino / área</label>
              <input id="m-dest" className="input" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Ej. Comedor general, Hospitalización piso 2" maxLength={80} />
            </div>
          )}

          <PhotoPicker value={photo} onChange={setPhoto} label={isIn ? 'Foto de evidencia (factura, producto recibido)' : 'Foto de evidencia (opcional)'} />

          <div>
            <label className="label" htmlFor="m-notes">Observaciones <span className="font-normal text-stone-400">(opcional)</span></label>
            <textarea id="m-notes" className="input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} />
          </div>

          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <button type="submit" className="btn-primary w-full py-3 text-base">
            {isIn ? <ArrowDownToLine size={20} /> : <ArrowUpFromLine size={20} />}
            {isIn ? 'Registrar entrada' : 'Registrar salida'}
          </button>
        </form>

        <aside className="card h-fit overflow-hidden">
          <h2 className="border-b border-stone-100 px-5 py-4 font-semibold">{isIn ? 'Últimas entradas' : 'Últimas salidas'}</h2>
          <ul className="divide-y divide-stone-100">
            {recent.map((m) => {
              const p = products.find((x) => x.id === m.productId)
              if (!p) return null
              return (
                <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductImage product={p} className="h-10 w-10 shrink-0 rounded-lg text-[0.5rem]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-stone-500">{formatDateTime(m.createdAt)}</p>
                  </div>
                  <span className={`text-sm font-semibold tabular-nums ${isIn ? 'text-emerald-700' : 'text-amber-700'}`}>{isIn ? '+' : '−'}{formatQty(m.quantity)} {p.unit}</span>
                </li>
              )
            })}
          </ul>
        </aside>
      </div>

      <ProductPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(p) => { setProductId(p.id); setError('') }} />
    </div>
  )
}
