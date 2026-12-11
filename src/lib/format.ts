import type { Unit } from './types'

export function money(n: number) {
  return 'Rs ' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const la1 = (a.lat * Math.PI) / 180
  const la2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function timeAgo(iso: string, lang: 'en' | 'te' = 'en') {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (mins < 1) return lang === 'te' ? 'ఇప్పుడే' : 'just now'
  if (mins < 60) return lang === 'te' ? `${mins} నిమిషాల క్రితం` : `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return lang === 'te' ? `${hours} గంటల క్రితం` : `${hours} h ago`
  const days = Math.round(hours / 24)
  return lang === 'te' ? `${days} రోజుల క్రితం` : `${days} day${days > 1 ? 's' : ''} ago`
}

export function shortDate(iso: string, lang: 'en' | 'te' = 'en') {
  const d = new Date(iso)
  return d.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

export function dateTime(iso: string, lang: 'en' | 'te' = 'en') {
  const d = new Date(iso)
  return d.toLocaleString(lang === 'te' ? 'te-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: lang !== 'te',
  })
}

export function countdown(iso: string, lang: 'en' | 'te' = 'en') {
  const ms = new Date(iso).getTime() - Date.now()
  if (ms <= 0) return lang === 'te' ? 'గడువు ముగిసింది' : 'expired'
  const mins = Math.ceil(ms / 60000)
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return lang === 'te' ? `${h} గం ${m} ని` : `${h}h ${m}m`
}

const MASS: Partial<Record<Unit, number>> = { kg: 1, quintal: 100, tonne: 1000 }
const WEIGHT_SPEC: Unit[] = ['bundle', 'bag', 'crate', 'trolley']

export function convertQty(qty: number, from: Unit, to: Unit, specKg?: number): number | null {
  if (from === to) return qty
  const toKg = (q: number, u: Unit): number | null => {
    if (MASS[u]) return q * MASS[u]!
    if (specKg && WEIGHT_SPEC.includes(u)) return q * specKg
    return null
  }
  const kg = toKg(qty, from)
  if (kg == null) return null
  if (MASS[to]) return Math.round((kg / MASS[to]!) * 100) / 100
  if (specKg && WEIGHT_SPEC.includes(to)) return Math.round((kg / specKg) * 100) / 100
  return null
}

export function mapsLink(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
}
