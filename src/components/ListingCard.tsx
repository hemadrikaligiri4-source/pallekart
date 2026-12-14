import { Link } from 'react-router-dom'
import { BadgeCheck, MapPin, Truck } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel } from '../lib/data'
import { distanceKm, perKgPrice } from '../lib/listing'
import { freeQty, useApp, useL } from '../lib/store'
import { money, timeAgo } from '../lib/format'
import { Stars, cx } from './ui'

export function Distance({ km, className }: { km: number; className?: string }) {
  const L = useL()
  return (
    <span className={cx('whitespace-nowrap', className)}>
      <MapPin size={12} className="inline -mt-0.5" />{' '}
      {km < 1 ? L('in your village', 'మీ ఊరిలో') : L(`about ${km} km`, `సుమారు ${km} కి.మీ`)}
    </span>
  )
}

export default function ListingCard({ listingId, fromVillageId }: { listingId: string; fromVillageId: string }) {
  const { state, findCrop } = useApp()
  const L = useL()
  const listing = state.listings.find((l) => l.id === listingId)
  if (!listing) return null
  const crop = findCrop(listing.cropId)
  const seller = state.users.find((u) => u.id === listing.sellerId)
  const village = VILLAGE_BY_ID[listing.villageId]
  if (!crop || !seller || !village) return null
  const km = distanceKm(fromVillageId, listing.villageId)
  const free = freeQty(listing)
  const perKg = listing.unit === 'kg' ? null : perKgPrice(listing)

  return (
    <Link to={`/b/listing/${listing.id}`} className="card flex gap-3 overflow-hidden p-2.5 transition hover:border-leaf-300">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
        <img src={listing.photos[0]} alt={crop.nameEn} className="h-full w-full object-cover" />
        <span className="absolute bottom-1 left-1 max-w-[calc(100%-8px)] rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white">
          {money(listing.price)}/{unitLabel(listing.unit, state.lang)}
        </span>
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-[15px] font-semibold leading-tight text-stone-900">
            {state.lang === 'te' ? crop.nameTe : crop.nameEn}
          </h3>
          {listing.delivery.enabled && <Truck size={15} className="mt-0.5 shrink-0 text-leaf-700" />}
        </div>
        <p className="mt-0.5 truncate text-xs text-stone-500">
          {seller.name} · {state.lang === 'te' ? village.nameTe : village.nameEn}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-stone-500">
          <Stars value={seller.rating || 0} size={11} />
          {seller.rating > 0 && <span className="text-stone-400">{seller.rating}</span>}
          {perKg ? (
            <span className="whitespace-nowrap text-stone-400">
              · ≈ {money(perKg)}/{L('kg', 'కి.లో')}
            </span>
          ) : null}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-leaf-50 px-1.5 py-0.5 text-[10px] font-semibold text-leaf-800">
            {free} {unitLabel(listing.unit, state.lang)} {L('free', 'అందుబాటులో')}
          </span>
          <span className="text-[10px] text-stone-400">
            {L('checked', 'చెక్ చేశారు')} {timeAgo(listing.stockConfirmedAt, state.lang)}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-stone-500">
          <Distance km={km} />
          {listing.delivery.enabled && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-leaf-700">
              <BadgeCheck size={12} /> {listing.delivery.fee === 0 ? L('Free delivery', 'ఉచిత డెలివరీ') : L('Delivers', 'డెలివరీ')}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

