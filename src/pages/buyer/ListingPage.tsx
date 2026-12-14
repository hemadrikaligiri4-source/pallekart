import { Link, useNavigate, useParams } from 'react-router-dom'
import { BadgeCheck, CalendarDays, Clock, MapPin, Truck, Weight } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
import { freeQty, useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, ScreenHeader, Stars, StatusPill } from '../../components/ui'
import { Distance } from '../../components/ListingCard'
import { deliveryEligible, distanceKm, perKgPrice } from '../../lib/listing'
import { mapsLink, money, shortDate } from '../../lib/format'

export default function ListingPage() {
  const { id } = useParams()
  const { state, user, findCrop } = useApp()
  const L = useL()
  const nav = useNavigate()
  const listing = state.listings.find((l) => l.id === id)

  if (!listing)
    return (
      <AppFrame>
        <ScreenHeader title={L('Listing', 'లిస్టింగ్')} back="/b" />
        <div className="p-6 text-sm text-stone-500">{L('This listing is not available.', 'ఈ లిస్టింగ్ అందుబాటులో లేదు.')}</div>
      </AppFrame>
    )

  const crop = findCrop(listing.cropId)
  const seller = state.users.find((u) => u.id === listing.sellerId)
  const village = VILLAGE_BY_ID[listing.villageId]
  const buyerVillage = state.draft.villageId ?? user?.villageId ?? 'v_rudrapur'
  const km = distanceKm(buyerVillage, listing.villageId)
  const eligibleDelivery = deliveryEligible(listing, buyerVillage)
  const own = listing.sellerId === user?.id
  const perKg = listing.unit === 'kg' ? null : perKgPrice(listing)

  return (
    <AppFrame>
      <ScreenHeader title={state.lang === 'te' ? crop?.nameTe ?? '' : crop?.nameEn ?? ''} subtitle={`${seller?.name} · ${state.lang === 'te' ? village?.nameTe : village?.nameEn}`} back="/b/results" />

      <div className="relative">
        <img src={listing.photos[0]} alt={crop?.nameEn} className="h-60 w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-900/60 to-transparent p-4">
          <div className="flex items-end justify-between">
            <div className="text-white">
              <p className="text-2xl font-extrabold">
                {money(listing.price)}
                <span className="text-sm font-medium"> / {unitLabel(listing.unit, state.lang)}</span>
              </p>
              <p className="text-xs text-white/80">
                {listing.negotiable ? L('Price is negotiable', 'ధర మాట్లాడుకోవచ్చు') : L('Fixed price', 'ఖచ్చిత ధర')}
              </p>
              {perKg ? (
                <p className="mt-0.5 text-[11px] font-medium text-white/90">
                  ≈ {money(perKg)} / {L('kg', 'కి.లో')}
                </p>
              ) : null}
            </div>
            <StatusPill status={listing.status} />
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 px-4 py-4 pb-36">
        <div className="card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold text-stone-900">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
              <p className="text-xs text-stone-500">{state.lang === 'te' ? crop?.nameEn : crop?.nameTe}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-leaf-50 px-2.5 py-1 text-[11px] font-semibold text-leaf-800">
              {freeQty(listing)} {unitLabel(listing.unit, state.lang)} {L('free', 'అందుబాటులో')}
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
            {L('The farmer sets this price. The app only shows it.', 'ఈ ధరను రైతే నిర్ణయిస్తారు. యాప్ దాన్ని చూపిస్తుంది మాత్రమే.')}
            {freeQty(listing) >= 5
              ? L(` Bulk orders available: up to ${freeQty(listing)} ${unitLabel(listing.unit, 'en')} in this lot.`, ` బల్క్ ఆర్డర్లు ఉన్నాయి: ఈ లాట్‌లో ${freeQty(listing)} ${unitLabel(listing.unit, 'te')} వరకు.`)
              : ''}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <Weight size={14} className="text-stone-400" />
              {listing.unitSpecKg
                ? L(`1 ${unitLabel(listing.unit, 'en')} ≈ ${listing.unitSpecKg} kg`, `1 ${unitLabel(listing.unit, 'te')} ≈ ${listing.unitSpecKg} కి.లో`)
                : L('Sold by weight', 'బరువు ప్రకారం')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} className="text-stone-400" />
              {L('Harvest', 'కోత')} {shortDate(listing.harvestDate, state.lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} className="text-stone-400" />
              {L('Stock checked', 'స్టాక్ చెక్')} {shortDate(listing.stockConfirmedAt, state.lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} className="text-stone-400" />
              <Distance km={km} />
            </span>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-leaf-100 text-sm font-bold text-leaf-800">
              {seller?.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                {seller?.name}
                {seller?.sellerStatus === 'VERIFIED' && <BadgeCheck size={15} className="text-leaf-700" />}
              </p>
              <p className="flex items-center gap-2 text-xs text-stone-500">
                <Stars value={seller?.rating ?? 0} size={11} /> {seller?.rating || '—'} · {seller?.deals} {L('deals', 'డీల్స్')}
              </p>
            </div>
            <Link to="/profile" className="text-[11px] font-semibold text-leaf-800">
              {L('Profile', 'ప్రొఫైల్')}
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <span className="rounded-lg bg-leaf-50 px-2 py-1.5 font-medium text-leaf-800">✓ {L('Phone verified', 'ఫోన్ ధృవీకరణ')}</span>
            <span className="rounded-lg bg-leaf-50 px-2 py-1.5 font-medium text-leaf-800">✓ {L('Farm verified by admin', 'అడ్మిన్ పొలం ధృవీకరణ')}</span>
          </div>
        </div>

        <div className="card p-4">
          <p className="text-sm font-semibold">{L('Pickup point', 'తీసుకునే చోటు')}</p>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">
            {villageLabel(village, state.lang)} · {listing.landmark}
          </p>
          <a
            href={mapsLink(village?.lat ?? 0, village?.lng ?? 0)}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost mt-2 py-2 text-xs"
          >
            <MapPin size={13} /> {L('Open in Maps', 'మ్యాప్‌లో చూడండి')}
          </a>
          <div className="mt-2">
            <Note tone="amber">
              {L(
                'The exact pin and phone number unlock after you and the seller confirm the order.',
                'మీరు, విక్రేత ఆర్డర్ ఖరారు చేసిన తర్వాతే ఖచ్చితమైన చిరునామా, ఫోన్ నంబర్ కనిపిస్తాయి.',
              )}
            </Note>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Truck size={15} className="text-leaf-700" /> {L('Delivery', 'డెలివరీ')}
            </p>
            {eligibleDelivery ? (
              <span className="rounded-full bg-leaf-100 px-2 py-0.5 text-[11px] font-semibold text-leaf-800">
                {L('Available', 'అందుబాటులో')}
              </span>
            ) : (
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-500">
                {L('Pickup only', 'తీసుకోవాలి')}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
            {eligibleDelivery
              ? L(
                  `Seller can deliver to your village. Fee ${money(listing.delivery.fee)}${listing.delivery.fee === 0 ? ' (free)' : ''}. Loading help: ${listing.loading === 'INCLUDED' ? 'included' : 'paid, agree on the phone'}.`,
                  `విక్రేత మీ ఊరికి డెలివరీ చేయగలరు. ఫీజు ${money(listing.delivery.fee)}${listing.delivery.fee === 0 ? ' (ఉచితం)' : ''}. లోడింగ్ సహాయం: ${listing.loading === 'INCLUDED' ? 'ఉచితం' : 'ఫోన్‌లో మాట్లాడుకోండి'}.`,
                )
              : L(
                  'This seller does not deliver to your village. You can collect from the farm.',
                  'ఈ విక్రేత మీ ఊరికి డెలివరీ చేయరు. మీరు పొలం నుంచి తీసుకోవచ్చు.',
                )}
          </p>
        </div>

        <p className="px-1 text-[11px] leading-relaxed text-stone-400">
          {L(
            'The app does not guarantee quality. Check the produce before you pay. Pay the farmer directly.',
            'నాణ్యతకు యాప్ హామీ ఇవ్వదు. డబ్బు చెల్లించే ముందు సరుకు చూసుకోండి. రైతుకు నేరుగా చెల్లించండి.',
          )}
        </p>
      </div>

      <div className="sticky bottom-[64px] z-20 border-t border-stone-200 bg-cream/95 p-3 backdrop-blur">
        {own ? (
          <Note tone="amber">{L('This is your listing.', 'ఇది మీ లిస్టింగ్.')}</Note>
        ) : (
          <Btn onClick={() => nav(`/b/receive/${listing.id}`)}>
            {L('Choose how to get it', 'ఎలా తీసుకోవాలో ఎంచుకోండి')}
          </Btn>
        )}
      </div>

    </AppFrame>
  )
}
