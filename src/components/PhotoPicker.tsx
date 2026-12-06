import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { compressImage } from '../utils/image'

export function PhotoPicker({ value, onChange, label = 'Foto' }: {
  value?: string
  onChange: (photo: string | undefined) => void
  label?: string
}) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('El archivo debe ser una imagen')
    setError('')
    setLoading(true)
    try {
      onChange(await compressImage(file))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      {value ? (
        <div className="relative overflow-hidden rounded-2xl border border-stone-200">
          <img src={value} alt="Vista previa" className="h-48 w-full object-cover" />
          <div className="absolute right-2 bottom-2 flex gap-2">
            <button type="button" onClick={() => cameraRef.current?.click()} className="rounded-full bg-white/90 p-2.5 text-stone-700 shadow" aria-label="Cambiar foto">
              <Camera size={18} />
            </button>
            <button type="button" onClick={() => onChange(undefined)} className="rounded-full bg-white/90 p-2.5 text-red-600 shadow" aria-label="Quitar foto">
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            disabled={loading}
            className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 px-3 py-5 text-sm font-medium text-stone-600 transition hover:border-guinda-600 hover:bg-guinda-50 hover:text-guinda-800"
          >
            <Camera size={24} />
            {loading ? 'Procesando…' : 'Tomar foto'}
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            disabled={loading}
            className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 px-3 py-5 text-sm font-medium text-stone-600 transition hover:border-guinda-600 hover:bg-guinda-50 hover:text-guinda-800"
          >
            <ImagePlus size={24} />
            Subir imagen
          </button>
        </div>
      )}
      {/* capture opens the rear camera directly on phones; on desktop it falls back to a file picker */}
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}
