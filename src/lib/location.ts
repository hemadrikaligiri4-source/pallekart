import { VILLAGES } from './data'
import { haversineKm } from './format'
import type { Village } from './types'

export type Point = { lat: number; lng: number }
export type Place = { label: string; detail: string; lat: number; lng: number }

export class LocationError extends Error {
  code: 'DENIED' | 'UNAVAILABLE' | 'TIMEOUT' | 'UNSUPPORTED' | 'SEARCH'
  constructor(code: LocationError['code']) {
    super(code)
    this.code = code
  }
}

/** The village closest to a phone point. Rapido style: no manual pick needed. */
export function nearestVillage(p: Point): { village: Village; km: number } {
  let best = VILLAGES[0]
  let bestKm = Infinity
  for (const v of VILLAGES) {
    const km = haversineKm(p, v)
    if (km < bestKm) {
      best = v
      bestKm = km
    }
  }
  return { village: best, km: Math.round(bestKm * 10) / 10 }
}

/** Ask the browser for the current phone location. */
export function currentPosition(): Promise<Point> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new LocationError('UNSUPPORTED'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) reject(new LocationError('DENIED'))
        else if (err.code === err.TIMEOUT) reject(new LocationError('TIMEOUT'))
        else reject(new LocationError('UNAVAILABLE'))
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  })
}

type PhotonFeature = {
  properties: {
    name?: string
    street?: string
    city?: string
    county?: string
    state?: string
    postcode?: string
  }
  geometry: { coordinates: [number, number] }
}

/**
 * Search a landmark, shop or village name near a point.
 * Uses Photon (OpenStreetMap data). It needs internet but no key.
 */
export async function searchLandmarks(query: string, near: Point): Promise<Place[]> {
  const term = query.trim()
  if (term.length < 3) return []
  const url =
    'https://photon.komoot.io/api/?limit=10&lang=en' +
    `&lat=${near.lat}&lon=${near.lng}&q=${encodeURIComponent(term)}`
  let res: Response
  try {
    res = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch {
    throw new LocationError('SEARCH')
  }
  if (!res.ok) throw new LocationError('SEARCH')
  const data = (await res.json()) as { features?: PhotonFeature[] }
  const rows = data.features ?? []
  const places: Place[] = rows.map((f) => {
    const p = f.properties
    const [lng, lat] = f.geometry.coordinates
    const detail = [p.street, p.city, p.county, p.state].filter(Boolean).join(', ')
    return {
      label: p.name || p.city || p.street || 'Place',
      detail: detail || p.postcode || p.state || '',
      lat,
      lng,
    }
  })
  // Keep nearby results first, so a village name does not jump to another state.
  const local = places.filter((p) => haversineKm(near, p) <= 60)
  return (local.length ? local : places).slice(0, 6)
}
