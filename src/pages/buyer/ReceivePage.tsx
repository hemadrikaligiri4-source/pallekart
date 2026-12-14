import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { LocateFixed, Store, Truck } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, PriceRow, ScreenHeader, cx } from '../../components/ui'
import { deliveryEligible, distanceKm } from '../../lib/listing'
import { convertQty, money, shortDate } from '../../lib/format'
import type { Mode } from '../../lib/types'

export default function ReceivePage() {
  const { id } = useParams()
  const { state, user, placeRequest, findCrop } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [mode, setMode] = useState<Mode>('PICKUP')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [offer, setOffer] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const listing = state.listings.find((l) => l.id === id)
  const crop = listing ? findCrop(listing.cropId) : undefined
  const villageId = state.draft.villageId ?? user?.villageId ?? 'v_rudrapur'
  const village = VILLAGE_BY_ID[villageId]
  const km = listing ? distanceKm(villageId, listing.villageId) : 0
  const eligible = listing ? deliveryEligible(listing, villageId) : false

  const orderQty = useMemo(() => {
    if (!listing) return 0
    return convertQty(state.draft.qty ?? 1, state.draft.unit ?? listing.unit, listing.unit, listing.unitSpecKg) ?? state.draft.qty ?? 1
  }, [listing, state.draft])

  if (!listing || !crop)
    return (
      <AppFrame>
        <ScreenHeader title={L('Not found', 'దొరకలేదు')} back="/b" />
      </AppFrame>
    )

  const unitPrice = listing.price
  const deliveryFee = mode === 'SELLER_DELIVERY' ? listing.delivery.fee : 0
  const askText = offer ?? String(unitPrice)
  const ask = Number(askText) || 0
  const lowestAsk = Math.round(unitPrice * 0.6)
  const askBad = listing.negotiable && (ask <= 0 || ask < lowestAsk || ask > unitPrice)
  const subtotal = ask * orderQty

  function send() {
    if (!user) return
    setSending(true)
    setError('')
    try {
      const req = placeRequest({
        listingId: listing!.id,
        qty: orderQty,
        unit: listing!.unit,
        mode,
        deliveryFee,
        villageId,
        address: address || state.draft.landmark || `${village?.nameEn} village`,
        neededDate: state.draft.neededDate ?? new Date().toISOString().slice(0, 10),
        note: note || undefined,
        askPrice: listing!.negotiable ? ask : undefined,
      })
      nav(`/b/request/${req.id}`, { replace: true })
    } catch (err) {
      setError((err as Error).message)
      setSending(false)
    }
  }

  return (
    <AppFrame>
      <ScreenHeader title={L('How will you get it?', 'ఎలా తీసుకుంటారు?')} subtitle={`${orderQty} ${unitLabel(listing.unit, state.lang)} · ${state.lang === 'te' ? village?.nameTe : village?.nameEn}`} back={`/b/listing/${listing.id}`} />

      <div className="flex-1 space-y-3 px-4 py-4 pb-40">
        <div className="card flex items-center gap-3 p-3">
          <img src={listing.photos[0]} alt="" className="h-14 w-14 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{state.lang === 'te' ? crop.nameTe : crop.nameEn}</p>
            <p className="text-xs text-stone-500">
              {money(unitPrice)} / {unitLabel(listing.unit, state.lang)}
              {listing.unitSpecKg ? ` · ≈${listing.unitSpecKg} ${state.lang === 'te' ? 'కి.లో' : 'kg'}` : ''}
            </p>
          </div>
          {state.draft.qty && state.draft.unit !== listing.unit && (
            <span className="text-[11px] text-stone-500">
              {state.draft.qty} {unitLabel(state.draft.unit ?? 'kg', state.lang)} ≈
            </span>
          )}
        </div>

        <p className="label mt-1">{L('Choose one', 'ఒకటి ఎంచుకోండి')}</p>

        <ModeCard
          active={mode === 'PICKUP'}
          onClick={() => setMode('PICKUP')}
          icon={<Store size={18} />}
          title={L('I collect from the farm', 'నేను పొలం నుంచి తీసుకుంటాను')}
          text={L(
            `Free. Go to ${village?.nameEn}, about ${km} km.`,
            km < 1 ? 'ఉచితం. మీ ఊరిలోనే ఉంది.' : `ఉచితం. ${village?.nameTe} కి సుమారు ${km} కి.మీ.`,
          )}
          price={L('No charge', 'ఛార్జీ లేదు')}
        />

        <ModeCard
          active={mode === 'SELLER_DELIVERY'}
          onClick={() => eligible && setMode('SELLER_DELIVERY')}
          disabled={!eligible}
          icon={<Truck size={18} />}
          title={L('Seller delivers', 'విక్రేత డెలివరీ చేస్తారు')}
          text={
            eligible
              ? L(`To your village. Loading: ${listing.loading === 'INCLUDED' ? 'seller helps' : 'paid, agree on call'}.`, `మీ ఊరికి. లోడింగ్: ${listing.loading === 'INCLUDED' ? 'విక్రేత సహాయం' : 'కాల్‌లో మాట్లాడుకోండి'}.`)
              : L('This seller does not deliver to your village.', 'ఈ విక్రేత మీ ఊరికి డెలివరీ చేయరు.')
          }
          price={eligible ? (listing.delivery.fee === 0 ? L('Free', 'ఉచితం') : money(listing.delivery.fee)) : L('Not available', 'లేదు')}
        />

        <div className="card flex items-start gap-3 p-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf-50 text-leaf-800">
            <LocateFixed size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-stone-800">{L('Your location', 'మీ లొకేషన్')}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
              {state.draft.landmark
                ? state.draft.landmark
                : L(`${village?.nameEn} village, ${km} km from the farm.`, `${village?.nameTe} · పొలం నుంచి ${km} కి.మీ.`)}
            </p>
            <button onClick={() => nav('/b/location')} className="mt-1 text-[11px] font-semibold text-leaf-800 underline">
              {L('Use my location or search a landmark', 'నా లొకేషన్ లేదా గుర్తు వెతకండి')}
            </button>
          </div>
        </div>

        {mode === 'SELLER_DELIVERY' && (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('Delivery details', 'డెలివరీ వివరాలు')}</p>
            <p className="mt-0.5 text-[11px] text-stone-500">
              {villageLabel(village, state.lang)} · {L('exact house details', 'ఇంటి వివరాలు')}
            </p>
            <input
              className="input mt-2"
              placeholder={L('House / street / landmark', 'ఇల్లు / వీధి / గుర్తు')}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        )}

        {listing.negotiable ? (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('Your price offer', 'మీ ధర ఆఫర్')}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
              {L(
                `Seller asks ${money(unitPrice)}. You can offer ${money(lowestAsk)} to ${money(unitPrice)} per ${unitLabel(listing.unit, 'en')}. The seller can accept or send a counter-offer.`,
                `విక్రేత ${money(unitPrice)} అడుగుతున్నారు. మీరు ${money(lowestAsk)} నుంచి ${money(unitPrice)} వరకు ఆఫర్ చేయవచ్చు (ఒక ${unitLabel(listing.unit, 'te')} కి). విక్రేత ఒప్పుకోవచ్చు లేదా కౌంటర్ ఆఫర్ పంపవచ్చు.`,
              )}
            </p>
            <input
              className="input mt-2"
              inputMode="decimal"
              value={askText}
              onChange={(e) => setOffer(e.target.value)}
              placeholder={L('Your price per unit', 'మీ ధర (యూనిట్‌కు)')}
            />
            {askBad ? (
              <p className="mt-1 text-[11px] font-medium text-red-600">
                {L(
                  `Enter a price between ${money(lowestAsk)} and ${money(unitPrice)}.`,
                  `${money(lowestAsk)} నుంచి ${money(unitPrice)} మధ్య ధర రాయండి.`,
                )}
              </p>
            ) : ask < unitPrice ? (
              <p className="mt-1 text-[11px] font-medium text-leaf-800">
                {L(`You ask ${money(unitPrice - ask)} less per unit.`, `మీరు యూనిట్‌కు ${money(unitPrice - ask)} తక్కువ అడుగుతున్నారు.`)}
              </p>
            ) : null}
          </div>
        ) : (
          <Note>
            {L('Fixed price. The seller does not negotiate on this lot.', 'ఖచ్చిత ధర. ఈ లాట్‌పై విక్రేత మాట్లాడరు.')}
          </Note>
        )}

        <div className="card p-4">
          <p className="text-sm font-semibold">{L('Price breakdown', 'ధర వివరాలు')}</p>
          <div className="mt-2 divide-y divide-stone-100">
            <PriceRow label={`${orderQty} ${unitLabel(listing.unit, state.lang)} × ${money(ask)}`} value={money(subtotal)} />
            <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={mode === 'SELLER_DELIVERY' ? money(deliveryFee) : money(0)} />
            <PriceRow label={L('Loading help', 'లోడింగ్ సహాయం')} value={listing.loading === 'INCLUDED' ? L('Included', 'ఉచితం') : L('Agree', 'మాట్లాడుకోండి')} />
            <PriceRow label={L('Total (crop + delivery)', 'మొత్తం (పంట + డెలివరీ)')} value={money(subtotal + deliveryFee)} strong />
          </div>
        </div>

        <div className="card p-4">
          <p className="text-sm font-semibold">{L('Needed on', 'కావాల్సిన తేదీ')}</p>
          <p className="text-xs text-stone-600">{shortDate(state.draft.neededDate ?? new Date().toISOString(), state.lang)}</p>
          <p className="mt-2 text-sm font-semibold">{L('Note to seller (optional)', 'విక్రేతకు సందేశం (ఐచ్ఛికం)')}</p>
          <input className="input mt-1.5" placeholder={L('Example: morning before 9 am', 'ఉదా: ఉదయం 9 గంటల లోపు')} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <Note tone="amber">
          {L(
            'Payment is between you and the seller, by cash or UPI. The app holds no money. You can cancel free until the seller accepts.',
            'డబ్బు మీకు, విక్రేతకు మధ్యే - నగదు లేదా UPI. యాప్ డబ్బు దగ్గర పెట్టుకోదు. విక్రేత ఒప్పుకునే వరకు ఉచితంగా రద్దు చేయవచ్చు.',
          )}
        </Note>

        {error && <Note tone="red">{error}</Note>}
      </div>

      <div className="sticky bottom-[64px] z-20 border-t border-stone-200 bg-cream/95 p-3 backdrop-blur">
        <Btn onClick={send} disabled={sending || askBad || ask <= 0 || (listing.negotiable && ask > unitPrice)}>
          {L('Send request', 'రిక్వెస్ట్ పంపండి')} · {money(subtotal + deliveryFee)}
        </Btn>
        <p className="mt-1 text-center text-[10px] text-stone-400">
          {L('Nothing is reserved until you confirm the seller\'s terms.', 'విక్రేత నిబంధనలు మీరు ఖరారు చేసే వరకు ఏదీ రిజర్వ్ కాదు.')}
        </p>
      </div>

    </AppFrame>
  )
}

function ModeCard({
  active,
  onClick,
  icon,
  title,
  text,
  price,
  disabled,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  title: string
  text: string
  price: string
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'flex w-full items-start gap-3 rounded-2xl border bg-white p-4 text-left transition',
        active && !disabled ? 'border-leaf-700 ring-2 ring-leaf-100' : 'border-stone-200',
        disabled && 'opacity-60',
      )}
    >
      <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl', active && !disabled ? 'bg-leaf-700 text-white' : 'bg-leaf-50 text-leaf-800')}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-stone-900">{title}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">{text}</p>
      </div>
      <div className="text-right">
        <p className="text-xs font-semibold text-stone-800">{price}</p>
        <span className={cx('mt-1 inline-block h-4 w-4 rounded-full border-2', active && !disabled ? 'border-leaf-700 bg-leaf-700' : 'border-stone-300')} />
      </div>
    </button>
  )
}
