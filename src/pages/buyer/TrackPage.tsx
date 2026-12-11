import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, MapPin, Navigation, Phone, Truck } from 'lucide-react'
import { CROP_BY_ID, VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, PriceRow, ScreenHeader, Sheet, StatusPill, cx } from '../../components/ui'
import { dateTime, mapsLink, money, shortDate } from '../../lib/format'

const REASONS = [
  { key: 'QUALITY', en: 'Quality is different', te: 'నాణ్యత భిన్నంగా ఉంది' },
  { key: 'QUANTITY', en: 'Quantity is short', te: 'పరిమాణం తక్కువ' },
  { key: 'DELIVERY', en: 'Delivery problem', te: 'డెలివరీ సమస్య' },
  { key: 'PAYMENT', en: 'Payment problem', te: 'చెల్లింపు సమస్య' },
  { key: 'SAFETY', en: 'Safety issue', te: 'భద్రతా సమస్య' },
]

const STEP_INDEX: Record<string, number> = {
  CONFIRMED: 0,
  PREPARING: 1,
  ON_THE_WAY: 2,
  ARRIVED: 3,
  HANDOVER_PENDING: 4,
  COMPLETED: 5,
  DISPUTED: 1,
}

const STEPS = [
  { key: 'CONFIRMED', en: 'Confirmed', te: 'ఖరారు' },
  { key: 'READY', en: 'Stock ready', te: 'స్టాక్ సిద్ధం' },
  { key: 'ON_THE_WAY', en: 'On the way', te: 'దారిలో' },
  { key: 'ARRIVED', en: 'Arrived', te: 'చేరుకున్నారు' },
  { key: 'HANDOVER_PENDING', en: 'Handover', te: 'అప్పగింత' },
  { key: 'COMPLETED', en: 'Completed', te: 'పూర్తయింది' },
]

export default function TrackPage() {
  const { id } = useParams()
  const { state, markOnTheWay, markArrived, completeOrder, disputeOrder, addReview } = useApp()
  const L = useL()
  const [actual, setActual] = useState('')
  const [report, setReport] = useState(false)
  const [reasonKey, setReasonKey] = useState('QUALITY')
  const [detail, setDetail] = useState('')
  const [stars, setStars] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  const order = state.orders.find((o) => o.id === id)
  if (!order)
    return (
      <AppFrame>
        <ScreenHeader title={L('Order', 'ఆర్డర్')} back="/b/orders" />
        <div className="p-6 text-sm text-stone-500">{L('Order not found.', 'ఆర్డర్ దొరకలేదు.')}</div>
      </AppFrame>
    )

  const crop = CROP_BY_ID[order.cropId]
  const other = state.users.find((u) => u.id === order.sellerId)
  const village = VILLAGE_BY_ID[order.villageId]
  const sellerVillage = VILLAGE_BY_ID[state.listings.find((l) => l.id === order.listingId)?.villageId ?? order.villageId]
  const stepIndex = order.status === 'CONFIRMED' && order.sellerReadyAt ? 1 : STEP_INDEX[order.status]
  const reviewed = state.reviews.some((r) => r.orderId === order.id)

  function complete() {
    const q = Number(actual)
    if (!q || q <= 0) {
      setError(L('Enter the quantity you received.', 'మీరు అందుకున్న పరిమాణం రాయండి.'))
      return
    }
    completeOrder(order!.id, q)
    setError('')
  }

  return (
    <AppFrame>
      <ScreenHeader title={`${state.lang === 'te' ? crop?.nameTe : crop?.nameEn}`} subtitle={`${order.ref} · ${shortDate(order.createdAt, state.lang)}`} back="/b/orders" right={<StatusPill status={order.status} />} />

      <div className="flex-1 space-y-3 px-4 py-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{L('Progress', 'పురోగతి')}</p>
            <span className="text-[11px] text-stone-400">
              {order.mode === 'PICKUP' ? L('You collect', 'మీరు తీసుకుంటారు') : L('Seller delivers', 'విక్రేత డెలివరీ')}
            </span>
          </div>
          <div className="mt-4 space-y-0">
            {STEPS.map((step, i) => {
              const active = i <= stepIndex
              return (
                <div key={step.key} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={cx('grid h-6 w-6 place-items-center rounded-full border-2 text-[10px]', active ? 'border-leaf-700 bg-leaf-700 text-white' : 'border-stone-200 bg-white text-stone-300')}>
                      {active ? '✓' : i + 1}
                    </span>
                    {i < STEPS.length - 1 && <span className={cx('h-7 w-0.5', i < stepIndex ? 'bg-leaf-600' : 'bg-stone-200')} />}
                  </div>
                  <div className="pb-3">
                    <p className={cx('text-sm font-medium', active ? 'text-stone-900' : 'text-stone-400')}>{L(step.en, step.te)}</p>
                    {step.key === 'READY' && order.sellerReadyAt && (
                      <p className="text-[11px] text-stone-400">{dateTime(order.sellerReadyAt, state.lang)}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {order.status !== 'COMPLETED' && order.status !== 'DISPUTED' && (
          <>
            <div className="card p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Phone size={14} className="text-leaf-700" /> {other?.name} <span className="text-xs font-normal text-stone-400">· {L('seller', 'విక్రేత')}</span>
              </p>
              <a href={`tel:+91${other?.phone}`} className="mt-2 inline-flex items-center gap-2 rounded-xl bg-leaf-50 px-3 py-2 text-sm font-semibold text-leaf-800">
                <Phone size={14} /> +91 {other?.phone}
              </a>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-stone-500">
                <MapPin size={13} className="mt-0.5 shrink-0" />
                {villageLabel(sellerVillage, state.lang)} · {state.listings.find((l) => l.id === order.listingId)?.landmark}
              </p>
              <a
                href={mapsLink(sellerVillage?.lat ?? 0, sellerVillage?.lng ?? 0)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-800"
              >
                <Navigation size={13} /> {L('Open directions in Google Maps', 'Google Maps లో దారి చూడండి')}
              </a>
            </div>

            <div className="card border-leaf-200 bg-leaf-50/60 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-leaf-800">{L('Handover code', 'అప్పగింత కోడ్')}</p>
              <p className="mt-1 font-mono text-3xl font-extrabold tracking-[0.35em] text-leaf-900">{order.code}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-leaf-800/80">
                {L('Tell this code to the seller only when you get the produce. The seller enters it to finish.', 'సరుకు అందినప్పుడే ఈ కోడ్ విక్రేతకు చెప్పండి. విక్రేత దాన్ని నమోదు చేసి పూర్తి చేస్తారు.')}
              </p>
            </div>
          </>
        )}

        {order.status === 'CONFIRMED' && !order.sellerReadyAt && (
          <Note tone="amber">{L('Please wait. The seller has not confirmed "stock ready" yet.', 'దయచేసి వేచి ఉండండి. విక్రేత "స్టాక్ సిద్ధం" ఇంకా నొక్కలేదు.')}</Note>
        )}

        {order.status === 'CONFIRMED' && order.sellerReadyAt && order.mode === 'PICKUP' && (
          <Btn onClick={() => markOnTheWay(order.id)}>
            <Truck size={16} /> {L('I am on the way', 'నేను దారిలో ఉన్నాను')}
          </Btn>
        )}
        {order.status === 'ON_THE_WAY' && (
          <Btn onClick={() => markArrived(order.id)}>{L('I have arrived', 'నేను చేరుకున్నాను')}</Btn>
        )}

        {order.status === 'ARRIVED' && (
          <Note tone="sky">
            {L('Show your handover code to the seller. The seller will enter it, then you confirm the quantity you got.', 'మీ అప్పగింత కోడ్ విక్రేతకు చూపండి. వారు నమోదు చేసిన తర్వాత మీరు అందుకున్న పరిమాణం ఖరారు చేయండి.')}
          </Note>
        )}

        {order.status === 'HANDOVER_PENDING' && (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('Check and receive', 'చూసి అందుకోండి')}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {L(`Ordered ${order.qty} ${unitLabel(order.unit, state.lang)}. Count or weigh what you got.`, `ఆర్డర్ ${order.qty} ${unitLabel(order.unit, state.lang)}. వచ్చినది లెక్కించండి లేదా తూకం వేయండి.`)}
            </p>
            <input className="input mt-2" inputMode="decimal" placeholder={L('Actual quantity received', 'వచ్చిన పరిమాణం')} value={actual} onChange={(e) => setActual(e.target.value)} />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            <Btn className="mt-3" onClick={complete}>{L('Confirm received', 'అందుకున్నాను')}</Btn>
            <p className="mt-2 text-[11px] text-stone-400">{L('The seller must enter your handover code first. If the quantity is different, the final total changes.', 'మొదట విక్రేత మీ కోడ్ నమోదు చేయాలి. పరిమాణం భిన్నంగా ఉంటే మొత్తం ధర మారుతుంది.')}</p>
          </div>
        )}

        {order.status === 'COMPLETED' && (
          <div className="card p-5">
            <div className="flex items-center gap-2 text-leaf-800">
              <CheckCircle2 size={18} />
              <p className="text-sm font-semibold">{L('Order completed', 'ఆర్డర్ పూర్తయింది')}</p>
            </div>
            <p className="mt-1 text-sm text-stone-500">
              {L(`You received ${order.actualQty ?? order.qty} ${unitLabel(order.unit, state.lang)}. Pay ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)} to the seller.`, `${order.actualQty ?? order.qty} ${unitLabel(order.unit, state.lang)} అందుకున్నారు. విక్రేతకు ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)} చెల్లించండి.`)}
            </p>
            {!reviewed ? (
              <div className="mt-3 border-t border-stone-100 pt-3">
                <p className="text-sm font-semibold">{L('Rate the seller', 'విక్రేతను రేట్ చేయండి')}</p>
                <div className="mt-1 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setStars(n)} className={cx('text-2xl', n <= stars ? 'text-amber-400' : 'text-stone-200')} aria-label={`${n} stars`}>
                      ★
                    </button>
                  ))}
                </div>
                <input className="input mt-2" placeholder={L('Say something about the deal', 'డీల్ గురించి రాయండి')} value={comment} onChange={(e) => setComment(e.target.value)} />
                <Btn variant="soft" className="mt-2" onClick={() => addReview(order.id, stars, comment)}>
                  {L('Send rating', 'రేటింగ్ పంపండి')}
                </Btn>
              </div>
            ) : (
              <p className="mt-2 text-xs font-medium text-leaf-800">✓ {L('Thank you for the rating.', 'రేటింగ్‌కు ధన్యవాదాలు.')}</p>
            )}
          </div>
        )}

        {order.status === 'DISPUTED' && (
          <Note tone="red">
            <span className="font-semibold">{L('Problem ticket', 'సమస్య టికెట్')} {order.ticketId}</span>
            <br />
            {L('The admin will call both sides. Keep the produce and the photos until the issue is closed.', 'అడ్మిన్ ఇరువైపులా కాల్ చేస్తారు. సమస్య ముగిసే వరకు సరుకు, ఫోటోలు దగ్గర ఉంచండి.')}
          </Note>
        )}

        <div className="card p-4">
          <p className="text-sm font-semibold">{L('Order details', 'ఆర్డర్ వివరాలు')}</p>
          <div className="mt-2 divide-y divide-stone-100">
            <PriceRow label={L('Quantity', 'పరిమాణం')} value={`${order.qty} ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Price', 'ధర')} value={`${money(order.price)} / ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={money(order.deliveryFee)} />
            <PriceRow label={L('Total', 'మొత్తం')} value={money(order.total)} strong />
          </div>
          <p className="mt-2 text-[11px] text-stone-400">
            {L(
              `Deliver / pickup: ${village?.nameEn}, ${village?.mandal}. Payment direct to the farmer.`,
              `డెలివరీ / తీసుకునే చోటు: ${village?.nameTe} · ${village?.mandalTe} మండలం. చెల్లింపు రైతుకే.`,
            )}
          </p>
        </div>

        {order.status !== 'COMPLETED' && order.status !== 'DISPUTED' && (
          <button onClick={() => setReport(true)} className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-red-600">
            <AlertTriangle size={13} /> {L('Report a problem', 'సమస్య చెప్పండి')}
          </button>
        )}

        <Link to="/b/orders" className="block pb-2 text-center text-xs text-stone-400">{L('All orders', 'అన్ని ఆర్డర్లు')}</Link>
      </div>

      <Sheet open={report} onClose={() => setReport(false)} title={L('Report a problem', 'సమస్య చెప్పండి')}>
        <div className="space-y-2">
          {REASONS.map((r) => (
            <button key={r.key} onClick={() => setReasonKey(r.key)} className={cx('flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm', reasonKey === r.key ? 'border-leaf-700 bg-leaf-50 font-medium' : 'border-stone-200')}>
              {L(r.en, r.te)}
            </button>
          ))}
          <textarea className="input min-h-[80px]" placeholder={L('What happened?', 'ఏం జరిగింది?')} value={detail} onChange={(e) => setDetail(e.target.value)} />
          <Btn
            onClick={() => {
              const chosen = REASONS.find((r) => r.key === reasonKey) ?? REASONS[0]
              disputeOrder(order.id, L(chosen.en, chosen.te), detail)
              setReport(false)
            }}
          >
            {L('Send to admin', 'అడ్మిన్‌కు పంపండి')}
          </Btn>
          <p className="text-[11px] text-stone-400">{L('You will get a ticket number. The admin calls both sides.', 'మీకు టికెట్ నంబర్ వస్తుంది. అడ్మిన్ ఇరువైపులా కాల్ చేస్తారు.')}</p>
        </div>
      </Sheet>
    </AppFrame>
  )
}
