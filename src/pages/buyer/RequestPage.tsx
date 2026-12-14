import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Clock, Phone, Timer } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, PriceRow, ScreenHeader, StatusPill } from '../../components/ui'
import { countdown, money, shortDate } from '../../lib/format'

export default function RequestPage() {
  const { id } = useParams()
  const { state, user, findCrop, cancelRequest, acceptRequest, acceptCounter, confirmRequest } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [error, setError] = useState('')

  const req = state.requests.find((r) => r.id === id)

  if (!req)
    return (
      <AppFrame>
        <ScreenHeader title={L('Request', 'రిక్వెస్ట్')} back="/b" />
        <div className="p-6 text-sm text-stone-500">{L('Request not found.', 'రిక్వెస్ట్ దొరకలేదు.')}</div>
      </AppFrame>
    )

  const crop = findCrop(req.cropId)
  const seller = state.users.find((u) => u.id === req.sellerId)
  const village = VILLAGE_BY_ID[req.villageId]
  const listing = state.listings.find((l) => l.id === req.listingId)
  const isBuyer = req.buyerId === user?.id
  const total = req.price * req.qty + req.deliveryFee

  function confirm() {
    try {
      const orderId = confirmRequest(req!.id)
      nav(`/b/order/${orderId}`, { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <AppFrame>
      <ScreenHeader title={L('Your request', 'మీ రిక్వెస్ట్')} subtitle={req.ref} back="/b" right={<StatusPill status={req.status} />} />

      <div className="flex-1 space-y-3 px-4 py-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <img src={listing?.photos[0] ?? '/crops/gaddi.jpg'} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
              <p className="text-xs text-stone-500">
                {req.qty} {unitLabel(req.unit, state.lang)} · {seller?.name}
              </p>
              <p className="text-[11px] text-stone-400">{state.lang === 'te' ? village?.nameTe : village?.nameEn}</p>
            </div>
            <p className="text-sm font-bold">{money(total)}</p>
          </div>
        </div>

        {error && <Note tone="red">{error}</Note>}

        {req.status === 'REQUESTED' && (
          <>
            <div className="card flex flex-col items-center px-5 py-8 text-center">
              <div className="relative mb-3 grid h-14 w-14 place-items-center rounded-full bg-amber-50 text-amber-600">
                <Clock size={26} />
                <span className="absolute inset-0 animate-ping rounded-full bg-amber-100 opacity-40" />
              </div>
              <p className="text-lg font-bold">{L('Waiting for seller', 'విక్రేత కోసం వేచి ఉంది')}</p>
              <p className="mt-1 max-w-xs text-sm text-stone-500">
                {L(`${seller?.name} must check real stock and answer. Nothing is reserved yet.`, `${seller?.name} నిజమైన స్టాక్ చెక్ చేసి సమాధానం ఇవ్వాలి. ఇంకా ఏదీ రిజర్వ్ కాలేదు.`)}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                <Timer size={13} /> {L('Expires in', 'గడువు')} {countdown(req.expiresAt, state.lang)}
              </p>
              <div className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-50 p-2.5 text-xs text-stone-500">
                <Phone size={13} /> {L('Seller phone unlocks after the seller checks your village.', 'విక్రేత మీ ఊరు చెక్ చేసిన తర్వాతే వారి ఫోన్ కనిపిస్తుంది.')}
              </div>
            </div>

            <Note tone="sky">
              {L(
                'Demo tip: tap "Simulate seller accept" to see the next step. In the pilot, switch to the Seller account (9800000021) or wait for the farmer.',
                'డెమో చిట్కా: తర్వాతి దశ చూడటానికి "విక్రేత ఒప్పుకున్నట్టు చూపించు" నొక్కండి. పైలట్‌లో విక్రేత ఖాతాకు (9800000021) మారండి లేదా రైతు కోసం వేచి ఉండండి.',
              )}
            </Note>
            {isBuyer && (
              <Btn
                variant="soft"
                onClick={() => {
                  try {
                    acceptRequest(req.id)
                  } catch (err) {
                    setError((err as Error).message)
                  }
                }}
              >
                {L('Simulate seller accept (demo)', 'విక్రేత ఒప్పుకున్నట్టు చూపించు (డెమో)')}
              </Btn>
            )}
            <Btn variant="ghost" onClick={() => { cancelRequest(req.id); nav('/b') }}>
              {L('Cancel request', 'రిక్వెస్ట్ రద్దు చేయండి')}
            </Btn>
          </>
        )}

        {req.status === 'COUNTER_OFFERED' && req.offer && (
          <>
            <div className="card p-4">
              <p className="text-sm font-semibold text-stone-800">{L('Seller sent a new offer', 'విక్రేత కొత్త ఆఫర్ పంపారు')}</p>
              <div className="mt-2 divide-y divide-stone-100">
                <PriceRow label={L('Your offer', 'మీ ఆఫర్')} value={`${money(req.price)} / ${unitLabel(req.unit, state.lang)}`} />
                <PriceRow label={L('New price', 'కొత్త ధర')} value={`${money(req.offer.price)} / ${unitLabel(req.unit, state.lang)}`} />
                <PriceRow label={L('Quantity', 'పరిమాణం')} value={`${req.offer.qty} ${unitLabel(req.unit, state.lang)}`} />
                <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={money(req.offer.deliveryFee)} />
              </div>
              {req.offer.note && <p className="mt-2 rounded-lg bg-stone-50 p-2 text-xs text-stone-600">{req.offer.note}</p>}
            </div>
            <Btn onClick={() => acceptCounter(req.id)}>{L(`Accept ${money(req.offer.price * req.offer.qty + req.offer.deliveryFee)}`, `${money(req.offer.price * req.offer.qty + req.offer.deliveryFee)} ఒప్పుకోండి`)}</Btn>
            <Btn variant="ghost" onClick={() => { cancelRequest(req.id); nav('/b') }}>{L('Decline and cancel', 'తిరస్కరించి రద్దు చేయండి')}</Btn>
          </>
        )}

        {req.status === 'SELLER_ACCEPTED' && (
          <>
            <div className="card p-4">
              <p className="text-sm font-semibold text-stone-800">{L('Final terms', 'చివరి నిబంధనలు')}</p>
              <p className="mt-0.5 text-xs text-stone-500">{L('Check everything. Confirm reserves the stock.', 'అన్నీ చూసుకోండి. ఖరారు చేస్తే స్టాక్ రిజర్వ్ అవుతుంది.')}</p>
              <div className="mt-2 divide-y divide-stone-100">
                <PriceRow label={L('Crop', 'పంట')} value={state.lang === 'te' ? crop?.nameTe ?? '' : crop?.nameEn ?? ''} />
                <PriceRow label={L('Quantity', 'పరిమాణం')} value={`${req.qty} ${unitLabel(req.unit, state.lang)}`} />
                <PriceRow label={L('Price', 'ధర')} value={`${money(req.price)} / ${unitLabel(req.unit, state.lang)}`} />
                <PriceRow label={L('How you get it', 'రవాణా')} value={req.mode === 'PICKUP' ? L('You collect', 'మీరు తీసుకుంటారు') : L('Seller delivers', 'విక్రేత డెలివరీ')} />
                <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={money(req.deliveryFee)} />
                <PriceRow label={L('Need on', 'కావాల్సిన తేదీ')} value={shortDate(req.neededDate, state.lang)} />
                <PriceRow label={L('Payment', 'చెల్లింపు')} value={L('Cash or UPI after delivery', 'డెలివరీ తర్వాత నగదు లేదా UPI')} />
                <PriceRow label={L('Final total', 'చివరి మొత్తం')} value={money(total)} strong />
              </div>
            </div>
            <Note tone="amber">
              {L(
                'This is the final amount. It stays fixed after you confirm. Pay cash or UPI only after you get the goods. Free cancel until you confirm.',
                'ఇదే చివరి మొత్తం. మీరు ఖరారు చేసిన తర్వాత ఇది మారదు. సరుకు అందిన తర్వాతే నగదు లేదా UPI చెల్లించండి. ఖరారు చేసే వరకు ఉచిత రద్దు.',
              )}
            </Note>
            <Btn onClick={confirm}>{L('Confirm - reserve this stock', 'ఖరారు చేయండి - స్టాక్ రిజర్వ్ అవుతుంది')}</Btn>
            <Btn variant="ghost" onClick={() => { cancelRequest(req.id); nav('/b') }}>{L('Cancel', 'రద్దు')}</Btn>
          </>
        )}

        {['REJECTED', 'CANCELLED', 'EXPIRED'].includes(req.status) && (
          <div className="card p-6 text-center">
            <p className="text-3xl">{req.status === 'REJECTED' ? '🙏' : req.status === 'EXPIRED' ? '⏳' : '✕'}</p>
            <p className="mt-2 font-semibold">
              {req.status === 'REJECTED'
                ? L('Seller cannot supply this now', 'విక్రేత ఇప్పుడు ఇవ్వలేరు')
                : req.status === 'EXPIRED'
                  ? L('Request expired', 'రిక్వెస్ట్ గడువు ముగిసింది')
                  : L('Request cancelled', 'రిక్వెస్ట్ రద్దు అయింది')}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              {req.rejectReason || L('No stock was reserved. Try another seller.', 'స్టాక్ రిజర్వ్ కాలేదు. వేరే విక్రేత ప్రయత్నించండి.')}
            </p>
            <div className="mt-4">
              <Btn to={`/b/results`}>{L('Try another seller', 'వేరే విక్రేత')}</Btn>
            </div>
          </div>
        )}

        {req.status === 'CONFIRMED' && (
          <div className="card p-6 text-center">
            <p className="text-3xl">✅</p>
            <p className="mt-2 font-semibold">{L('Order confirmed', 'ఆర్డర్ ఖరారు')}</p>
            <Btn className="mt-4" to={`/b/orders`}>{L('See my orders', 'నా ఆర్డర్లు')}</Btn>
          </div>
        )}

        <Link to="/b" className="block pt-1 text-center text-xs text-stone-400">
          {L('Back to home', 'హోమ్‌కు')}
        </Link>
      </div>
    </AppFrame>
  )
}
