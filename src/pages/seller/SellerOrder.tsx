import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { CROP_BY_ID, VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, PriceRow, ScreenHeader, StatusPill } from '../../components/ui'
import { money, shortDate } from '../../lib/format'

export default function SellerOrder() {
  const { id } = useParams()
  const { state, markReady, markPreparing, markOnTheWay, markArrived, verifyHandover } = useApp()
  const L = useL()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const order = state.orders.find((o) => o.id === id)
  if (!order)
    return (
      <AppFrame>
        <ScreenHeader title={L('Order', 'ఆర్డర్')} back="/s/orders" />
        <div className="p-6 text-sm text-stone-500">{L('Order not found.', 'ఆర్డర్ దొరకలేదు.')}</div>
      </AppFrame>
    )

  const crop = CROP_BY_ID[order.cropId]
  const buyer = state.users.find((u) => u.id === order.buyerId)
  const village = VILLAGE_BY_ID[order.villageId]

  function submitCode() {
    const good = verifyHandover(order!.id, code)
    if (!good) {
      setError(L('Wrong code. Ask the buyer again.', 'కోడ్ తప్పు. కొనుగోలుదారుని మళ్లీ అడగండి.'))
      return
    }
    setError('')
  }

  return (
    <AppFrame>
      <ScreenHeader title={`${state.lang === 'te' ? crop?.nameTe : crop?.nameEn}`} subtitle={order.ref} back="/s/orders" right={<StatusPill status={order.status} />} />
      <div className="flex-1 space-y-3 px-4 py-4">
        <div className="card p-4">
          <p className="text-xs font-medium text-stone-400">{L('Buyer', 'కొనుగోలుదారు')}</p>
          <p className="text-base font-bold">{buyer?.name}</p>
          <a href={`tel:+91${buyer?.phone}`} className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-leaf-50 px-2.5 py-1.5 text-xs font-semibold text-leaf-800">
            <Phone size={13} /> +91 {buyer?.phone}
          </a>
          <p className="mt-1.5 text-xs text-stone-500">
            {villageLabel(village, state.lang)} · {order.mode === 'PICKUP' ? L('Buyer collects', 'కొనుగోలుదారు తీసుకుంటారు') : L('You deliver', 'మీరు డెలివరీ')}
          </p>
        </div>

        <div className="card p-4">
          <div className="divide-y divide-stone-100">
            <PriceRow label={L('Quantity', 'పరిమాణం')} value={`${order.qty} ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Price', 'ధర')} value={`${money(order.price)} / ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={money(order.deliveryFee)} />
            <PriceRow label={L('Total', 'మొత్తం')} value={money(order.total)} strong />
            <PriceRow label={L('Date', 'తేదీ')} value={shortDate(order.createdAt, state.lang)} />
          </div>
        </div>

        {order.status === 'CONFIRMED' && !order.sellerReadyAt && (
          <>
            <Note tone="amber">{L('The buyer is waiting for your "stock ready" confirmation.', 'కొనుగోలుదారు మీ "స్టాక్ సిద్ధం" కోసం వేచి ఉన్నారు.')}</Note>
            <Btn onClick={() => markReady(order.id)}>{L('Stock ready - confirmed', 'స్టాక్ సిద్ధం - ధృవీకరించండి')}</Btn>
          </>
        )}

        {order.status === 'CONFIRMED' && order.sellerReadyAt && order.mode === 'SELLER_DELIVERY' && (
          <Btn onClick={() => markPreparing(order.id)}>{L('Start preparing', 'సిద్ధం చేయడం మొదలుపెట్టండి')}</Btn>
        )}
        {(order.status === 'PREPARING' || (order.status === 'CONFIRMED' && order.sellerReadyAt && order.mode === 'SELLER_DELIVERY')) && (
          <Btn variant="soft" onClick={() => markOnTheWay(order.id)}>{L('I am on the way', 'నేను దారిలో ఉన్నాను')}</Btn>
        )}
        {order.status === 'ON_THE_WAY' && order.mode === 'SELLER_DELIVERY' && (
          <Btn onClick={() => markArrived(order.id)}>{L('I have arrived', 'నేను చేరుకున్నాను')}</Btn>
        )}

        {['ARRIVED', 'HANDOVER_PENDING'].includes(order.status) && (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('Verify handover code', 'అప్పగింత కోడ్ నమోదు')}</p>
            <p className="mt-0.5 text-xs text-stone-500">{L('Ask the buyer for the 4-digit code. Enter it here.', 'కొనుగోలుదారు దగ్గర 4 అంకెల కోడ్ అడగండి. ఇక్కడ నమోదు చేయండి.')}</p>
            <input className="input mt-2 text-center font-mono text-2xl tracking-[0.4em]" inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="0000" />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            {!order.sellerReadyAt ? (
              <p className="mt-2 text-xs text-stone-500">{L('Confirm stock ready first.', 'మొదట స్టాక్ సిద్ధం అని ధృవీకరించండి.')}</p>
            ) : (
              <Btn className="mt-2" onClick={submitCode} disabled={code.length !== 4}>{L('Confirm handover', 'అప్పగింత ఖరారు')}</Btn>
            )}
            <p className="mt-2 text-[11px] text-stone-400">{L('The buyer then confirms the quantity received. Payment is direct.', 'తర్వాత కొనుగోలుదారు అందుకున్న పరిమాణం ఖరారు చేస్తారు. చెల్లింపు నేరుగా.')}</p>
          </div>
        )}

        {order.status === 'CONFIRMED' && order.sellerReadyAt && order.mode === 'PICKUP' && (
          <Note tone="sky">
            {L('Stock ready. Waiting for the buyer to come. When they arrive, enter their 4-digit code below.', 'స్టాక్ సిద్ధం. కొనుగోలుదారు రావాలి. వారు చేరుకున్నప్పుడు వారి 4 అంకెల కోడ్ కింద నమోదు చేయండి.')}
          </Note>
        )}

        {order.status === 'HANDOVER_PENDING' && (
          <Note tone="sky">{L('Handover done. Waiting for the buyer to confirm receipt.', 'అప్పగింత పూర్తయింది. కొనుగోలుదారు అందుకున్నట్టు ఖరారు చేయాలి.')}</Note>
        )}

        {order.status === 'COMPLETED' && (
          <Note tone="leaf">
            {L(`Completed. Buyer received ${order.actualQty ?? order.qty} ${unitLabel(order.unit, state.lang)}. Collect ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)} directly.`, `పూర్తయింది. కొనుగోలుదారు ${order.actualQty ?? order.qty} ${unitLabel(order.unit, state.lang)} అందుకున్నారు. ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)} నేరుగా తీసుకోండి.`)}
          </Note>
        )}

        <p className="text-center text-[11px] text-stone-400">{L('Never share your password. Only share the handover code at the farm.', 'పాస్‌వర్డ్ ఎవరికీ చెప్పకండి. పొలంలో అప్పగింత కోడ్ మాత్రమే చెప్పండి.')}</p>
      </div>
    </AppFrame>
  )
}
