import { VILLAGE_BY_ID } from './data'
import { haversineKm } from './format'
import type { Crop, Listing, Unit } from './types'

const KG_PER_UNIT: Partial<Record<Unit, number>> = { kg: 1, quintal: 100, tonne: 1000 }

function kgPerUnit(listing: Pick<Listing, 'unit' | 'unitSpecKg'>) {
  return listing.unitSpecKg ?? KG_PER_UNIT[listing.unit]
}

export function perKgPrice(listing: Pick<Listing, 'unit' | 'unitSpecKg' | 'price'>) {
  const kg = kgPerUnit(listing)
  return kg ? listing.price / kg : null
}

export function distanceKm(fromVillageId: string, toVillageId: string) {
  const a = VILLAGE_BY_ID[fromVillageId]
  const b = VILLAGE_BY_ID[toVillageId]
  if (!a || !b) return 0
  return Math.round(haversineKm(a, b) * 10) / 10
}

export type PriceBand = { base: number; min: number; max: number }

function nicePrice(n: number) {
  if (n >= 1000) return Math.round(n / 50) * 50
  if (n >= 100) return Math.round(n / 5) * 5
  return Math.max(1, Math.round(n))
}

/**
 * The app sets a base price and a fair band. The seller picks the real price
 * inside this band. Default band: 60% to 200% of the base price.
 */
export function priceBand(crop: Pick<Crop, 'priceHint' | 'priceMin' | 'priceMax'>): PriceBand {
  const base = Math.max(1, crop.priceHint)
  const min = crop.priceMin && crop.priceMin > 0 ? crop.priceMin : nicePrice(base * 0.6)
  const max = crop.priceMax && crop.priceMax > min ? crop.priceMax : nicePrice(base * 2)
  return { base, min, max: Math.max(min + 1, max) }
}

/**
 * A band is only usable when the listing unit is the crop's price unit.
 * Other units have no fixed weight, so we do not guess a band there.
 */
export function listingPriceBand(
  crop: Crop | undefined,
  unit: Unit,
): PriceBand | null {
  if (!crop || crop.priceUnit !== unit) return null
  return priceBand(crop)
}

export function deliveryEligible(listing: Listing, villageId: string) {
  if (!listing.delivery.enabled) return false
  return (
    listing.delivery.villages.includes(villageId) ||
    distanceKm(listing.villageId, villageId) <= listing.delivery.maxKm
  )
}
