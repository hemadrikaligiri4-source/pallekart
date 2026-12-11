import { VILLAGE_BY_ID } from './data'
import { haversineKm } from './format'
import type { Listing } from './types'

export function distanceKm(fromVillageId: string, toVillageId: string) {
  const a = VILLAGE_BY_ID[fromVillageId]
  const b = VILLAGE_BY_ID[toVillageId]
  if (!a || !b) return 0
  return Math.round(haversineKm(a, b) * 10) / 10
}

export function deliveryEligible(listing: Listing, villageId: string) {
  if (!listing.delivery.enabled) return false
  return (
    listing.delivery.villages.includes(villageId) ||
    distanceKm(listing.villageId, villageId) <= listing.delivery.maxKm
  )
}
