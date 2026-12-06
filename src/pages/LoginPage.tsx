import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/catalogs'
import { useStore } from '../store/AppStore'

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'admin@issste.gob.mx', password: 'Admin123' },
  { label: 'Almacenista', email: 'almacen@issste.gob.mx', password: 'Almacen123' },
  { label: 'Consulta', email: 'consulta@issste.gob.mx', password: 'Consulta123' },
]

const MAX_ATTEMPTS = 5

export function LoginPage() {
  const { currentUser, login } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)

  if (currentUser) return <Navigate to="/" replace />
  const locked = attempts >= MAX_ATTEMPTS

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (locked) return
    const result = login(email, password)
    if (result.ok) return navigate('/', { replace: true })
    const next = attempts + 1
    setAttempts(next)
    setError(next >= MAX_ATTEMPTS ? 'Demasiados intentos. El acceso se bloqueó temporalmente.' : result.error)
    if (next >= MAX_ATTEMPTS) setTimeout(() => { setAttempts(0); setError('') }, 30_000)
  }

  return (
    <div className="flex min-h-dvh">
      <section className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-guinda-800 p-12 text-white lg:flex">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-guinda-700/60" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-gold-500/20" />
        <div className="relative flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="h-11 w-11" />
          <div>
            <p className="font-bold">ISSSTE</p>
            <p className="text-sm text-gold-400">Servicio de Alimentación</p>
          </div>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-bold">Control de inventario de alimentos</h1>
          <p className="mt-4 text-lg text-guinda-100">Registra entradas y salidas, consulta existencias en tiempo real y recibe alertas de stock bajo y caducidad.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <span key={c.id} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">{c.emoji} {c.name}</span>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-guinda-200">Disponible en computadora, tablet y celular</p>
      </section>

      <section className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <img src="/favicon.svg" alt="" className="h-16 w-16" />
            <p className="mt-3 text-xl font-bold">Inventario de Alimentos</p>
            <p className="text-sm text-gold-600">ISSSTE</p>
          </div>

          <h2 className="text-2xl font-bold">Iniciar sesión</h2>
          <p className="mt-1 text-sm text-stone-500">Ingresa con la cuenta que te asignó el administrador.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">Correo institucional</label>
              <div className="relative">
                <Mail size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
                <input id="email" type="email" autoComplete="username" required className="input pl-10" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@issste.gob.mx" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="password">Contraseña</label>
              <div className="relative">
                <Lock size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required className="input px-10" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-400" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={locked} className="btn-primary w-full py-3">Entrar</button>
          </form>

          <div className="mt-8 rounded-2xl border border-dashed border-gold-400 bg-gold-100/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold-600 uppercase"><ShieldCheck size={14} /> Cuentas de demostración</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button key={a.email} type="button" onClick={() => { setEmail(a.email); setPassword(a.password); setError('') }} className="rounded-lg bg-white px-2 py-2 text-xs font-medium text-stone-700 shadow-sm hover:bg-stone-50">
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
