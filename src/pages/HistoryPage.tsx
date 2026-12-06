import { ArrowDownToLine, ArrowUpFromLine, Download, Image as ImageIcon, Inbox, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState, Modal, PageHeader, ProductImage } from '../components/ui'
import { useStore } from '../store/AppStore'
import type { Movement, MovementType } from '../types'
import { formatDate, formatDateTime, formatQty, normalize } from '../utils/format'

type TypeFilter = 'ALL' | MovementType

const csvCell = (v: string | number | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`

export function HistoryPage() {
  const { movements, products, users } = useStore()
  const [type, setType] = useState<TypeFilter>('ALL')
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [preview, setPreview] = useState<Movement | null>(null)

  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users])

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return movements.filter((m) => {
      const day = m.createdAt.slice(0, 10)
      if (type !== 'ALL' && m.type !== type) return false
      if (from && day < from) return false
      if (to && day > to) return false
      if (q) {
        const p = productById.get(m.productId)
        const haystack = normalize(`${p?.name} ${m.reason} ${m.lot ?? ''} ${userById.get(m.userId)?.name ?? ''}`)
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [movements, type, query, from, to, productById, userById])

  const exportCsv = () => {
    const header = ['Fecha', 'Tipo', 'Alimento', 'Cantidad', 'Unidad', 'Motivo', 'Lote', 'Caducidad', 'Proveedor', 'Destino', 'Usuario', 'Observaciones']
    const rows = filtered.map((m) => {
      const p = productById.get(m.productId)
      return [formatDateTime(m.createdAt), m.type === 'IN' ? 'Entrada' : 'Salida', p?.name, m.quantity, p?.unit, m.reason, m.lot, m.expiresAt, m.supplier, m.destination, userById.get(m.userId)?.name, m.notes]
    })
    const csv = '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `movimientos-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const previewProduct = preview ? productById.get(preview.productId) : undefined

  return (
    <div>
      <PageHeader
        title="Historial"
        subtitle="Bitácora de entradas y salidas. Los movimientos no se pueden borrar."
        action={<button onClick={exportCsv} className="btn-secondary"><Download size={18} /> Exportar Excel</button>}
      />

      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
          <input className="input pl-10" placeholder="Alimento, motivo, lote o usuario…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="flex rounded-xl border border-stone-300 bg-white p-1 text-sm font-medium sm:col-span-2 lg:col-span-1">
          {([['ALL', 'Todos'], ['IN', 'Entradas'], ['OUT', 'Salidas']] as const).map(([v, label]) => (
            <button key={v} onClick={() => setType(v)} className={`flex-1 rounded-lg px-3 py-1.5 transition ${type === v ? 'bg-guinda-800 text-white' : 'text-stone-600'}`}>{label}</button>
          ))}
        </div>
        <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Desde" />
        <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Hasta" />
      </div>

      <p className="mb-3 text-sm text-stone-500">{filtered.length} movimientos</p>

      {filtered.length === 0 ? (
        <div className="card"><EmptyState icon={<Inbox size={28} />} title="Sin movimientos" text="No hay registros con esos filtros." /></div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="space-y-3 md:hidden">
            {filtered.map((m) => {
              const p = productById.get(m.productId)
              if (!p) return null
              return (
                <li key={m.id} className="card flex items-center gap-3 p-3" onClick={() => setPreview(m)}>
                  <ProductImage product={p} className="h-12 w-12 shrink-0 rounded-xl text-[0.6rem]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="truncate text-xs text-stone-500">{m.reason} · {userById.get(m.userId)?.name}</p>
                    <p className="text-xs text-stone-400">{formatDateTime(m.createdAt)}</p>
                  </div>
                  <span className={`font-semibold tabular-nums ${m.type === 'IN' ? 'text-emerald-700' : 'text-amber-700'}`}>{m.type === 'IN' ? '+' : '−'}{formatQty(m.quantity)} {p.unit}</span>
                </li>
              )
            })}
          </ul>

          {/* Desktop: table */}
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-left text-xs tracking-wide text-stone-500 uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Alimento</th>
                  <th className="px-4 py-3 text-right font-medium">Cantidad</th>
                  <th className="px-4 py-3 font-medium">Motivo</th>
                  <th className="px-4 py-3 font-medium">Detalle</th>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((m) => {
                  const p = productById.get(m.productId)
                  if (!p) return null
                  return (
                    <tr key={m.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 whitespace-nowrap text-stone-500">{formatDateTime(m.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${m.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {m.type === 'IN' ? <ArrowDownToLine size={12} /> : <ArrowUpFromLine size={12} />}
                          {m.type === 'IN' ? 'Entrada' : 'Salida'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <ProductImage product={p} className="h-8 w-8 shrink-0 rounded-lg text-[0.4rem]" />
                          <span className="font-medium">{p.name}</span>
                        </div>
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap tabular-nums ${m.type === 'IN' ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {m.type === 'IN' ? '+' : '−'}{formatQty(m.quantity)} {p.unit}
                      </td>
                      <td className="px-4 py-3">{m.reason}</td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {m.type === 'IN'
                          ? [m.lot && `Lote ${m.lot}`, m.expiresAt && `Cad. ${formatDate(m.expiresAt)}`].filter(Boolean).join(' · ') || '—'
                          : m.destination ?? '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{userById.get(m.userId)?.name ?? '—'}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => setPreview(m)} className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100" aria-label="Ver detalle">
                          <ImageIcon size={16} className={m.photo ? 'text-guinda-700' : ''} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.type === 'IN' ? 'Detalle de entrada' : 'Detalle de salida'}>
        {preview && previewProduct && (
          <div className="space-y-4">
            {preview.photo ? (
              <img src={preview.photo} alt="Evidencia" className="max-h-72 w-full rounded-2xl object-cover" />
            ) : (
              <ProductImage product={previewProduct} className="h-40 w-full rounded-2xl text-[1.3rem]" />
            )}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {([
                ['Alimento', previewProduct.name],
                ['Cantidad', `${preview.type === 'IN' ? '+' : '−'}${formatQty(preview.quantity)} ${previewProduct.unit}`],
                ['Motivo', preview.reason],
                ['Fecha', formatDateTime(preview.createdAt)],
                ['Registró', userById.get(preview.userId)?.name],
                preview.type === 'IN' ? ['Proveedor', preview.supplier] : ['Destino', preview.destination],
                ...(preview.type === 'IN' ? [['Lote', preview.lot], ['Caducidad', preview.expiresAt && formatDate(preview.expiresAt)]] : []),
              ] as [string, string | undefined][]).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-stone-500">{k}</dt>
                  <dd className="font-medium">{v || '—'}</dd>
                </div>
              ))}
            </dl>
            {preview.notes && <p className="rounded-xl bg-stone-50 p-3 text-sm">{preview.notes}</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
