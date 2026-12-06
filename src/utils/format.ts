export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 10)

const qtyFormatter = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 })
export const formatQty = (n: number): string => qtyFormatter.format(n)

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export const daysUntil = (iso: string): number => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(iso)
  end.setHours(0, 0, 0, 0)
  return Math.round((end.getTime() - start.getTime()) / 86_400_000)
}

export const isToday = (iso: string): boolean =>
  new Date(iso).toDateString() === new Date().toDateString()

export const normalize = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
