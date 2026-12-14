import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, MapPin, Navigation, Phone, ShieldCheck } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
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

const STEPS = [
  { key: 'CONFIRMED_BY_BUYER', en: 'You confirmed', te: 'మీరు ఖరారు చేశారు' },
  { key: 'SELLER_CHECK', en: 'Seller checks location', te: 'విక్రేత లొకేషన్ చెక్' },
  { key: 'ORDER_CONFIRMED', en: 'Order confirmed', te: 'ఆర్డర్ ఖరారు' },
  { key: 'DELIVERY_CODE', en: 'Delivery code', te: 'డెలివరీ కోడ్' },
  { key: 'COMPLETED', en: 'Completed', te: 'పూర్తయింది' },
]

export default function TrackPage() {
  const { id } = useParams()
  const { state, findCrop, completeOrder, disputeOrder, addReview } = useApp()
  const L = useL()
  const [actual, setActual] = useState('')
  const [pay, setPay] = useState<'CASH' | 'UPI'>('CASH')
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

  const crop = findCrop(order.cropId)
  const seller = state.users.find((u) => u.id === order.sellerId)
  const listing = state.listings.find((l) => l.id === order.listingId)
  const buyerVillage = VILLAGE_BY_ID[order.villageId]
  const sellerVillage = VILLAGE_BY_ID[listing?.villageId ?? order.villageId]
  const phoneOpen = Boolean(order.phoneUnlockedAt)
  const reviewed = state.reviews.some((r) => r.orderId === order.id)
  const stepIndex =
    order.status === 'COMPLETED' ? 4 : order.status === 'HANDOVER_PENDING' ? 3 : order.status === 'CONFIRMED' || order.status === 'DISPUTED' ? 2 : 1

  function complete() {
    const q = Number(actual)
    if (!q || q <= 0) {
      setError(L('Enter the quantity you received.', 'మీరు అందుకున్న పరిమాణం రాయండి.'))
      return
    }
    completeOrder(order!.id, q, pay)
    setError('')
  }

  return (
    <AppFrame>
      <ScreenHeader
        title={`${state.lang === 'te' ? crop?.nameTe : crop?.nameEn}`}
        subtitle={`${order.ref} · ${shortDate(order.createdAt, state.lang)}`}
        back="/b/orders"
        right={<StatusPill status={order.status} />}
      />

      <div className="flex-1 space-y-3 px-4 py-4 pb-28">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{L('Progress', 'పురోగతి')}</p>
            <span className="text-[11px] text-stone-400">
              {order.mode === 'PICKUP' ? L('You collect', 'మీరు తీసుకుంటారు') : L('Seller delivers', 'విక్రేత డెలివరీ')}
            </span>
          </div>
          <div className="mt-4">
            {STEPS.map((step, i) => {
              const active = i <= stepIndex
              return (
                <div key={step.key} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={cx(
                        'grid h-6 w-6 place-items-center rounded-full border-2 text-[10px]',
                        active ? 'border-leaf-700 bg-leaf-700 text-white' : 'border-stone-200 bg-white text-stone-300',
                      )}
                    >
                      {active ? '✓' : i + 1}
                    </span>
                    {i < STEPS.length - 1 && <span className={cx('h-7 w-0.5', i < stepIndex ? 'bg-leaf-600' : 'bg-stone-200')} />}
                  </div>
                  <div className="pb-3">
                    <p className={cx('text-sm font-medium', active ? 'text-stone-900' : 'text-stone-400')}>{L(step.en, step.te)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {order.status !== 'COMPLETED' && (
          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Phone size={14} className="text-leaf-700" /> {seller?.name}
              <span className="text-xs font-normal text-stone-400">· {L('seller', 'విక్రేత')}</span>
            </p>
            {phoneOpen ? (
              <a
                href={`tel:+91${seller?.phone}`}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-leaf-50 px-3 py-2 text-sm font-semibold text-leaf-800"
              >
                <Phone size={14} /> +91 {seller?.phone}
              </a>
            ) : (
              <p className="mt-2 flex items-center gap-1.5 rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone-500">
                <ShieldCheck size={13} />{' '}
                {L(
                  'The phone number opens after the seller checks your village and stock.',
                  'విక్రేత మీ ఊరు, స్టాక్ చూసుకున్న తర్వాతే ఫోన్ నంబర్ కనిపిస్తుంది.',
                )}
              </p>
            )}
            <p className="mt-2 flex items-start gap-1.5 text-xs text-stone-500">
              <MapPin size={13} className="mt-0.5 shrink-0" />
              {villageLabel(sellerVillage, state.lang)} · {listing?.landmark}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-stone-500">
              <MapPin size={13} className="mt-0.5 shrink-0" />
              {L('Delivery point', 'డెలివరీ చోటు')}: {villageLabel(buyerVillage, state.lang)}
              {order.address && order.address !== `${buyerVillage?.nameEn} village` ? ` · ${order.address}` : ''}
            </p>
            <a
              href={mapsLink(sellerVillage?.lat ?? 0, sellerVillage?.lng ?? 0)}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-800"
            >
              <Navigation size={13} /> {L('Open the farm in Google Maps', 'పొలం Google Maps లో చూడండి')}
            </a>
          </div>
        )}

        {order.status === 'AWAITING_SELLER' && (
          <>
            {!phoneOpen && (
              <Note tone="amber">
                {L(
                  'Your order is with the seller. They check your location and the stock now. This page shows their phone number when they confirm.',
                  'మీ ఆర్డర్ విక్రేత దగ్గర ఉంది. వారు మీ లొకేషన్, స్టాక్ చూస్తున్నారు. ఖరారు చేసిన వెంటనే ఫోన్ నంబర్ కనిపిస్తుంది.',
                )}
              </Note>
            )}
            <div className="card border-leaf-200 bg-leaf-50/60 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-leaf-800">
                {L('Order confirmation code', 'ఆర్డర్ కన్ఫర్మేషన్ కోడ్')}
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold tracking-[0.3em] text-leaf-900">{order.confirmCode}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-leaf-800/80">
                {L(
                  'Call the seller. Read this 6-digit code only on the call. The seller types it here to confirm the order.',
                  'విక్రేతకు కాల్ చేయండి. ఈ 6 అంకెల కోడ్ కాల్‌లోనే చెప్పండి. వారు దాన్ని నమోదు చేస్తే ఆర్డర్ ఖరారు అవుతుంది.',
                )}
              </p>
            </div>
          </>
        )}

        {order.status === 'CONFIRMED' && (
          <>
            <Note tone="sky">
              {L(
                'Order confirmed. Call the seller for pickup or delivery timing.',
                'ఆర్డర్ ఖరారైంది. తీసుకునే లేదా డెలివరీ సమయం కోసం విక్రేతకు కాల్ చేయండి.',
              )}
            </Note>
            <div className="card border-leaf-200 bg-leaf-50/60 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-leaf-800">
                {L('Delivery code', 'డెలివరీ కోడ్')}
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold tracking-[0.35em] text-leaf-900">{order.deliveryCode}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-leaf-800/80">
                {L(
                  'Check the produce first. Give this code to the seller only after you get the goods. Then record your payment here.',
                  'మొదట సరుకు చూసుకోండి. సరుకు అందిన తర్వాతే ఈ కోడ్ విక్రేతకు చెప్పండి. తర్వాత ఇక్కడ చెల్లింపు నమోదు చేయండి.',
                )}
              </p>
            </div>
          </>
        )}

        {order.status === 'HANDOVER_PENDING' && (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('Check and receive', 'చూసి అందుకోండి')}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {L(
                `Ordered ${order.qty} ${unitLabel(order.unit, state.lang)}. Count or weigh what you got.`,
                `ఆర్డర్ ${order.qty} ${unitLabel(order.unit, state.lang)}. వచ్చినది లెక్కించండి లేదా తూకం వేయండి.`,
              )}
            </p>
            <input
              className="input mt-2"
              inputMode="decimal"
              placeholder={L('Actual quantity received', 'వచ్చిన పరిమాణం')}
              value={actual}
              onChange={(e) => setActual(e.target.value)}
            />
            <p className="mt-3 text-xs font-medium text-stone-600">{L('How did you pay?', 'ఎలా చెల్లించారు?')}</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(['CASH', 'UPI'] as const).map((m) => (
                <button key={m} onClick={() => setPay(m)} className={cx('chip justify-center py-2.5', pay === m && 'chip-active')}>
                  {m === 'CASH' ? L('Cash', 'నగదు') : 'UPI'}
                </button>
              ))}
            </div>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            <Btn className="mt-3" onClick={complete}>
              {L('Confirm received and paid', 'అందుకున్నాను, చెల్లించాను')}
            </Btn>
            <p className="mt-2 text-[11px] text-stone-400">
              {L(
                'The seller entered your delivery code. Pay the farmer directly by cash or UPI. If the quantity is different, the final total changes.',
                'విక్రేత మీ డెలివరీ కోడ్ నమోదు చేశారు. రైతుకు నేరుగా నగదు లేదా UPI చెల్లించండి. పరిమాణం భిన్నంగా ఉంటే మొత్తం ధర మారుతుంది.',
              )}
            </p>
          </div>
        )}

        {order.status === 'COMPLETED' && (
          <div className="card p-5">
            <div className="flex items-center gap-2 text-leaf-800">
              <CheckCircle2 size={18} />
              <p className="text-sm font-semibold">{L('Order completed', 'ఆర్డర్ పూర్తయింది')}</p>
            </div>
            <p className="mt-1 text-sm text-stone-500">
              {L(
                `You received ${order.actualQty ?? order.qty} ${unitLabel(order.unit, state.lang)}. Final amount ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)}.`,
                `${order.actualQty ?? order.qty} ${unitLabel(order.unit, state.lang)} అందుకున్నారు. చివరి మొత్తం ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)}.`,
              )}
            </p>
            <p className="mt-1 inline-flex rounded-full bg-leaf-100 px-2.5 py-1 text-[11px] font-semibold text-leaf-800">
              {order.paymentStatus === 'PAID'
                ? order.paymentMode === 'UPI'
                  ? L('Paid by UPI', 'UPI ద్వారా చెల్లించారు')
                  : L('Paid by cash', 'నగదు ద్వారా చెల్లించారు')
                : L('Payment pending', 'చెల్లింపు పెండింగ్')}
            </p>
            <p className="mt-2 text-[11px] text-stone-400">
              {L('Delivery code used', 'వాడిన డెలివరీ కోడ్')}: {order.deliveryCode}
            </p>
            {!reviewed ? (
              <div className="mt-3 border-t border-stone-100 pt-3">
                <p className="text-sm font-semibold">{L('Rate the seller', 'విక్రేతను రేట్ చేయండి')}</p>
                <div className="mt-1 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setStars(n)}
                      className={cx('text-2xl', n <= stars ? 'text-amber-400' : 'text-stone-200')}
                      aria-label={`${n} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <input
                  className="input mt-2"
                  placeholder={L('Say something about the deal', 'డీల్ గురించి రాయండి')}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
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
            <span className="font-semibold">
              {L('Problem ticket', 'సమస్య టికెట్')} {order.ticketId}
            </span>
            <br />
            {L(
              'The admin will call both sides. Keep the produce and the photos until the issue is closed.',
              'అడ్మిన్ ఇరువైపులా కాల్ చేస్తారు. సమస్య ముగిసే వరకు సరుకు, ఫోటోలు దగ్గర ఉంచండి.',
            )}
          </Note>
        )}

        <div className="card p-4">
          <p className="text-sm font-semibold">{L('Order details', 'ఆర్డర్ వివరాలు')}</p>
          <div className="mt-2 divide-y divide-stone-100">
            <PriceRow label={L('Quantity', 'పరిమాణం')} value={`${order.qty} ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Price (agreed)', 'ఒప్పుకున్న ధర')} value={`${money(order.price)} / ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={money(order.deliveryFee)} />
            <PriceRow
              label={L('Payment', 'చెల్లింపు')}
              value={order.paymentMode ? (order.paymentMode === 'UPI' ? 'UPI' : L('Cash', 'నగదు')) : L('Cash or UPI on delivery', 'డెలివరీపై నగదు/UPI')}
            />
            <PriceRow label={L('Final total', 'చివరి మొత్తం')} value={money(order.total)} strong />
          </div>
          <p className="mt-2 text-[11px] text-stone-400">
            {L(
              `Deliver / pickup: ${buyerVillage?.nameEn}, ${buyerVillage?.mandal}. Payment direct to the farmer.`,
              `డెలివరీ / తీసుకునే చోటు: ${buyerVillage?.nameTe} · ${buyerVillage?.mandalTe} మండలం. చెల్లింపు రైతుకే.`,
            )}
          </p>
          {order.events.length > 0 && (
            <p className="mt-1 text-[11px] text-stone-400">
              {L('Last update', 'చివరి అప్‌డేట్')}: {dateTime(order.events[order.events.length - 1].at, state.lang)}
            </p>
          )}
        </div>

        {order.status !== 'COMPLETED' && order.status !== 'DISPUTED' && (
          <button onClick={() => setReport(true)} className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-red-600">
            <AlertTriangle size={13} /> {L('Report a problem', 'సమస్య చెప్పండి')}
          </button>
        )}

        <Link to="/b/orders" className="block pb-2 text-center text-xs text-stone-400">
          {L('All orders', 'అన్ని ఆర్డర్లు')}
        </Link>
      </div>

      <Sheet open={report} onClose={() => setReport(false)} title={L('Report a problem', 'సమస్య చెప్పండి')}>
        <div className="space-y-2">
          {REASONS.map((r) => (
            <button
              key={r.key}
              onClick={() => setReasonKey(r.key)}
              className={cx(
                'flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm',
                reasonKey === r.key ? 'border-leaf-700 bg-leaf-50 font-medium' : 'border-stone-200',
              )}
            >
              {L(r.en, r.te)}
            </button>
          ))}
          <textarea
            className="input min-h-[80px]"
            placeholder={L('What happened?', 'ఏం జరిగింది?')}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
          />
          <Btn
            onClick={() => {
              const chosen = REASONS.find((r) => r.key === reasonKey) ?? REASONS[0]
              disputeOrder(order.id, L(chosen.en, chosen.te), detail)
              setReport(false)
            }}
          >
            {L('Send to admin', 'అడ్మిన్‌కు పంపండి')}
          </Btn>
          <p className="text-[11px] text-stone-400">
            {L('You will get a ticket number. The admin calls both sides.', 'మీకు టికెట్ నంబర్ వస్తుంది. అడ్మిన్ ఇరువైపులా కాల్ చేస్తారు.')}
          </p>
        </div>
      </Sheet>
    </AppFrame>
  )
}
