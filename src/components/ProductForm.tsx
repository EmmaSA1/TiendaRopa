import { useState, type FormEvent } from 'react'
import { CATEGORIES, UNITS } from '../data/catalogs'
import type { CategoryId, NewProduct, Product, Unit } from '../types'
import { PhotoPicker } from './PhotoPicker'

export function ProductForm({ initial, onSubmit, onCancel }: {
  initial?: Product
  onSubmit: (data: NewProduct) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [categoryId, setCategoryId] = useState<CategoryId>(initial?.categoryId ?? 'carnes')
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? 'kg')
  const [minStock, setMinStock] = useState(String(initial?.minStock ?? ''))
  const [description, setDescription] = useState(initial?.description ?? '')
  const [photo, setPhoto] = useState<string | undefined>(initial?.photo)
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const min = Number(minStock)
    if (name.trim().length < 2) return setError('Escribe el nombre del alimento')
    if (!Number.isFinite(min) || min < 0) return setError('El stock mínimo debe ser 0 o mayor')
    onSubmit({ name: name.trim(), categoryId, unit, minStock: min, description: description.trim() || undefined, photo })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PhotoPicker value={photo} onChange={setPhoto} label="Foto del alimento" />

      <div>
        <label className="label" htmlFor="p-name">Nombre</label>
        <input id="p-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Pechuga de pollo" maxLength={80} autoFocus={!initial} />
      </div>

      <div>
        <span className="label">Categoría</span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryId(c.id)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                categoryId === c.id ? 'border-guinda-700 bg-guinda-50 text-guinda-800 ring-2 ring-guinda-100' : 'border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              <span className="text-xl">{c.emoji}</span>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="p-unit">Unidad</label>
          <select id="p-unit" className="input" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
            {UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="p-min">Stock mínimo</label>
          <input id="p-min" className="input" type="number" inputMode="decimal" min={0} step="any" value={minStock} onChange={(e) => setMinStock(e.target.value)} placeholder="0" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="p-desc">Descripción <span className="font-normal text-stone-400">(opcional)</span></label>
        <textarea id="p-desc" className="input min-h-20" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Presentación, marca, condiciones de almacenamiento…" maxLength={300} />
      </div>

      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancelar</button>
        <button type="submit" className="btn-primary flex-1">{initial ? 'Guardar cambios' : 'Registrar alimento'}</button>
      </div>
    </form>
  )
}
