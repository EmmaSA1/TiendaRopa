import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Modal, PageHeader, useToast } from '../components/ui'
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from '../data/catalogs'
import { useStore } from '../store/AppStore'
import type { Role } from '../types'
import { formatDate } from '../utils/format'

const ROLES: Role[] = ['SUPER_ADMIN', 'ALMACENISTA', 'CONSULTA']

const ROLE_STYLES: Record<Role, string> = {
  SUPER_ADMIN: 'bg-guinda-100 text-guinda-800',
  ALMACENISTA: 'bg-gold-100 text-gold-600',
  CONSULTA: 'bg-stone-100 text-stone-600',
}

// Mirrors the backend password policy
const passwordIssues = (pwd: string): string[] => [
  ...(pwd.length < 8 ? ['mínimo 8 caracteres'] : []),
  ...(!/[A-Z]/.test(pwd) ? ['una mayúscula'] : []),
  ...(!/[a-z]/.test(pwd) ? ['una minúscula'] : []),
  ...(!/\d/.test(pwd) ? ['un número'] : []),
]

const generatePassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  const values = crypto.getRandomValues(new Uint32Array(10))
  const pwd = Array.from(values, (v) => chars[v % chars.length]).join('')
  return passwordIssues(pwd).length ? generatePassword() : pwd
}

function UserForm({ onDone }: { onDone: () => void }) {
  const { addUser } = useStore()
  const toast = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('ALMACENISTA')
  const [password, setPassword] = useState(generatePassword)
  const [error, setError] = useState('')
  const issues = passwordIssues(password)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3) return setError('Escribe el nombre completo')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Correo no válido')
    if (issues.length) return setError(`La contraseña necesita: ${issues.join(', ')}`)
    const result = addUser({ name: name.trim(), email: email.trim().toLowerCase(), role, password })
    if (!result.ok) return setError(result.error)
    toast(`Usuario creado. Contraseña temporal: ${password}`)
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="u-name">Nombre completo</label>
        <input id="u-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoFocus />
      </div>
      <div>
        <label className="label" htmlFor="u-email">Correo institucional</label>
        <input id="u-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@issste.gob.mx" />
      </div>
      <div>
        <span className="label">Rol</span>
        <div className="space-y-2">
          {ROLES.map((r) => (
            <label key={r} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${role === r ? 'border-guinda-700 bg-guinda-50 ring-2 ring-guinda-100' : 'border-stone-200 hover:bg-stone-50'}`}>
              <input type="radio" name="role" className="mt-1 accent-guinda-800" checked={role === r} onChange={() => setRole(r)} />
              <div>
                <p className="text-sm font-semibold">{ROLE_LABELS[r]}</p>
                <p className="text-xs text-stone-500">{ROLE_DESCRIPTIONS[r]}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="u-pwd">Contraseña temporal</label>
        <div className="flex gap-2">
          <input id="u-pwd" className="input font-mono" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setPassword(generatePassword())} className="btn-secondary shrink-0" title="Generar contraseña segura"><KeyRound size={18} /></button>
        </div>
        <p className={`mt-1.5 text-xs ${issues.length ? 'text-red-600' : 'text-emerald-700'}`}>
          {issues.length ? `Falta: ${issues.join(', ')}` : 'Contraseña segura. El usuario deberá cambiarla en su primer ingreso.'}
        </p>
      </div>
      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onDone} className="btn-secondary flex-1">Cancelar</button>
        <button type="submit" className="btn-primary flex-1">Crear usuario</button>
      </div>
    </form>
  )
}

export function UsersPage() {
  const { users, currentUser, updateUser } = useStore()
  const toast = useToast()
  const [creating, setCreating] = useState(false)

  const toggle = (id: string, active: boolean) => {
    const result = updateUser(id, { active })
    toast(result.ok ? (active ? 'Usuario activado' : 'Usuario desactivado') : result.error, result.ok ? 'success' : 'error')
  }

  const changeRole = (id: string, role: Role) => {
    const result = updateUser(id, { role })
    toast(result.ok ? 'Rol actualizado' : result.error, result.ok ? 'success' : 'error')
  }

  return (
    <div>
      <PageHeader
        title="Usuarios"
        subtitle="Solo el Super Admin puede dar de alta y administrar cuentas"
        action={<button onClick={() => setCreating(true)} className="btn-primary"><UserPlus size={18} /> Nuevo usuario</button>}
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-gold-400/60 bg-gold-100/60 p-4 text-sm text-stone-700">
        <ShieldCheck className="mt-0.5 shrink-0 text-gold-600" size={20} />
        <p>No existe registro público: cada cuenta la crea un administrador. Los usuarios desactivados no pueden entrar, pero su historial se conserva para auditoría.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {users.map((u) => {
          const isMe = u.id === currentUser?.id
          return (
            <div key={u.id} className={`card p-4 ${u.active ? '' : 'opacity-60'}`}>
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-guinda-800 text-sm font-bold text-white">
                  {u.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{u.name} {isMe && <span className="text-xs font-normal text-stone-400">(tú)</span>}</p>
                  <p className="truncate text-sm text-stone-500">{u.email}</p>
                  <p className="mt-0.5 text-xs text-stone-400">Alta: {formatDate(u.createdAt)}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-stone-600'}`}>
                  {u.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <select
                  className={`flex-1 rounded-lg border-0 px-2.5 py-2 text-sm font-medium ${ROLE_STYLES[u.role]}`}
                  value={u.role}
                  disabled={isMe}
                  onChange={(e) => changeRole(u.id, e.target.value as Role)}
                  aria-label="Rol"
                >
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
                {!isMe && (
                  <button onClick={() => toggle(u.id, !u.active)} className={`btn py-2 text-xs ${u.active ? 'border border-red-200 text-red-600 hover:bg-red-50' : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}>
                    {u.active ? 'Desactivar' : 'Activar'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="Nuevo usuario">
        <UserForm onDone={() => setCreating(false)} />
      </Modal>
    </div>
  )
}
