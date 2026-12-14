import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapPin, Navigation, Phone, ShieldCheck } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, PriceRow, ScreenHeader, StatusPill } from '../../components/ui'
import { mapsLink, money, shortDate } from '../../lib/format'
import { distanceKm } from '../../lib/listing'

export default function SellerOrder() {
  const { id } = useParams()
  const { state, findCrop, unlockOrderContact, confirmOrderBySeller, verifyDelivery } = useApp()
  const L = useL()
  const [code, setCode] = useState('')
  const [deliveryCode, setDeliveryCode] = useState('')
  const [error, setError] = useState('')
  const [deliveryError, setDeliveryError] = useState('')

  const order = state.orders.find((o) => o.id === id)
  if (!order)
    return (
      <AppFrame>
        <ScreenHeader title={L('Order', 'ఆర్డర్')} back="/s/orders" />
        <div className="p-6 text-sm text-stone-500">{L('Order not found.', 'ఆర్డర్ దొరకలేదు.')}</div>
      </AppFrame>
    )

  const crop = findCrop(order.cropId)
  const buyer = state.users.find((u) => u.id === order.buyerId)
  const listing = state.listings.find((l) => l.id === order.listingId)
  const buyerVillage = VILLAGE_BY_ID[order.villageId]
  const km = listing ? distanceKm(listing.villageId, order.villageId) : 0
  const phoneOpen = Boolean(order.phoneUnlockedAt)

  function submitConfirm() {
    const good = confirmOrderBySeller(order!.id, code)
    if (!good) {
      setError(L('Wrong code. Ask the buyer to read the 6-digit code again.', 'కోడ్ తప్పు. కొనుగోలుదారుని 6 అంకెల కోడ్ మళ్లీ అడగండి.'))
      return
    }
    setError('')
  }

  function submitDelivery() {
    const good = verifyDelivery(order!.id, deliveryCode)
    if (!good) {
      setDeliveryError(L('Wrong delivery code. Ask the buyer after you hand over the goods.', 'డెలివరీ కోడ్ తప్పు. సరుకు ఇచ్చిన తర్వాత కొనుగోలుదారుని అడగండి.'))
      return
    }
    setDeliveryError('')
  }

  return (
    <AppFrame>
      <ScreenHeader
        title={`${state.lang === 'te' ? crop?.nameTe : crop?.nameEn}`}
        subtitle={order.ref}
        back="/s/orders"
        right={<StatusPill status={order.status} />}
      />
      <div className="flex-1 space-y-3 px-4 py-4 pb-28">
        <div className="card p-4">
          <p className="text-xs font-medium text-stone-400">{L('Buyer', 'కొనుగోలుదారు')}</p>
          <p className="text-base font-bold">{buyer?.name}</p>
          {phoneOpen ? (
            <a
              href={`tel:+91${buyer?.phone}`}
              className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-leaf-50 px-2.5 py-1.5 text-xs font-semibold text-leaf-800"
            >
              <Phone size={13} /> +91 {buyer?.phone}
            </a>
          ) : (
            <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-stone-50 px-2.5 py-1.5 text-[11px] text-stone-500">
              <ShieldCheck size={12} /> {L('Phone opens after you confirm the location.', 'మీరు లొకేషన్ ఖరారు చేసిన తర్వాత ఫోన్ కనిపిస్తుంది.')}
            </p>
          )}
          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-stone-500">
            <MapPin size={13} className="mt-0.5 shrink-0" />
            {villageLabel(buyerVillage, state.lang)} · {km === 0 ? L('your village', 'మీ ఊరు') : `${km} ${L('km', 'కి.మీ')}`}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {L('Delivery point', 'డెలివరీ చోటు')}: {order.address}
          </p>
          <a
            href={mapsLink(buyerVillage?.lat ?? 0, buyerVillage?.lng ?? 0)}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-800"
          >
            <Navigation size={13} /> {L('Open the buyer village in Google Maps', 'కొనుగోలుదారు ఊరు Google Maps లో చూడండి')}
          </a>
          <p className="mt-1.5 text-[11px] text-stone-400">
            {order.mode === 'PICKUP' ? L('Buyer collects from your farm', 'కొనుగోలుదారు మీ పొలం నుంచి తీసుకుంటారు') : L('You deliver to this point', 'మీరు ఈ చోటుకు డెలివరీ చేయాలి')}
          </p>
        </div>

        <div className="card p-4">
          <div className="divide-y divide-stone-100">
            <PriceRow label={L('Quantity', 'పరిమాణం')} value={`${order.qty} ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Price', 'ధర')} value={`${money(order.price)} / ${unitLabel(order.unit, state.lang)}`} />
            <PriceRow label={L('Delivery fee', 'డెలివరీ ఛార్జీ')} value={money(order.deliveryFee)} />
            <PriceRow
              label={L('Payment', 'చెల్లింపు')}
              value={order.paymentMode === 'UPI' ? 'UPI' : order.paymentMode === 'CASH' ? L('Cash', 'నగదు') : L('Cash or UPI on delivery', 'డెలివరీపై నగదు/UPI')}
            />
            <PriceRow label={L('Final total', 'చివరి మొత్తం')} value={money(order.total)} strong />
            <PriceRow label={L('Date', 'తేదీ')} value={shortDate(order.createdAt, state.lang)} />
          </div>
        </div>

        {order.status === 'AWAITING_SELLER' && !phoneOpen && (
          <>
            <Note tone="amber">
              {L(
                'Check the buyer village and the distance. Then confirm that the stock is really there. This unlocks both phone numbers.',
                'కొనుగోలుదారు ఊరు, దూరం చూసుకోండి. స్టాక్ నిజంగా ఉందని ఖరారు చేయండి. అప్పుడు ఇరువైపులా ఫోన్ నంబర్లు కనిపిస్తాయి.',
              )}
            </Note>
            <Btn onClick={() => unlockOrderContact(order.id)}>
              <ShieldCheck size={16} /> {L('Location and stock checked - show phone', 'లొకేషన్, స్టాక్ చెక్ అయింది - ఫోన్ చూపించు')}
            </Btn>
          </>
        )}

        {order.status === 'AWAITING_SELLER' && phoneOpen && (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('Confirm the order code', 'ఆర్డర్ కోడ్ ఖరారు చేయండి')}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {L(
                'Call the buyer. They read a 6-digit order confirmation code. Type it here.',
                'కొనుగోలుదారుకు కాల్ చేయండి. వారు 6 అంకెల ఆర్డర్ కోడ్ చెబుతారు. ఇక్కడ నమోదు చేయండి.',
              )}
            </p>
            <input
              className="input mt-2 text-center font-mono text-2xl tracking-[0.35em]"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            <Btn className="mt-2" onClick={submitConfirm} disabled={code.length !== 6}>
              {L('Confirm order with code', 'కోడ్‌తో ఆర్డర్ ఖరారు చేయండి')}
            </Btn>
          </div>
        )}

        {order.status === 'CONFIRMED' && (
          <div className="card p-4">
            <p className="text-sm font-semibold">{L('After handover: delivery code', 'అప్పగింత తర్వాత: డెలివరీ కోడ్')}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {L(
                'Hand over the goods first. Then ask the buyer for the 4-digit delivery code and type it here.',
                'మొదట సరుకు ఇవ్వండి. తర్వాత కొనుగోలుదారు దగ్గర 4 అంకెల డెలివరీ కోడ్ అడిగి ఇక్కడ నమోదు చేయండి.',
              )}
            </p>
            <input
              className="input mt-2 text-center font-mono text-2xl tracking-[0.4em]"
              inputMode="numeric"
              maxLength={4}
              value={deliveryCode}
              onChange={(e) => setDeliveryCode(e.target.value.replace(/\D/g, ''))}
              placeholder="0000"
            />
            {deliveryError && <p className="mt-1 text-xs text-red-600">{deliveryError}</p>}
            <Btn className="mt-2" onClick={submitDelivery} disabled={deliveryCode.length !== 4}>
              {L('Confirm delivery code', 'డెలివరీ కోడ్ ఖరారు')}
            </Btn>
            <p className="mt-2 text-[11px] text-stone-400">
              {L('The buyer then records the quantity and payment.', 'తర్వాత కొనుగోలుదారు పరిమాణం, చెల్లింపు నమోదు చేస్తారు.')}
            </p>
          </div>
        )}

        {order.status === 'HANDOVER_PENDING' && (
          <Note tone="sky">
            {L(
              'Delivery code accepted. Waiting for the buyer to confirm the quantity and payment.',
              'డెలివరీ కోడ్ ఒప్పుకున్నాం. కొనుగోలుదారు పరిమాణం, చెల్లింపు ఖరారు చేయాలి.',
            )}
          </Note>
        )}

        {order.status === 'COMPLETED' && (
          <Note tone="leaf">
            {L(
              `Completed. Buyer received ${order.actualQty ?? order.qty} ${unitLabel(order.unit, 'en')}. Final amount ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)}, marked paid by ${order.paymentMode === 'UPI' ? 'UPI' : 'cash'}.`,
              `పూర్తయింది. కొనుగోలుదారు ${order.actualQty ?? order.qty} ${unitLabel(order.unit, 'te')} అందుకున్నారు. చివరి మొత్తం ${money((order.actualQty ?? order.qty) * order.price + order.deliveryFee)}, ${order.paymentMode === 'UPI' ? 'UPI' : 'నగదు'} ద్వారా చెల్లించారు.`,
            )}
          </Note>
        )}

        {order.status === 'DISPUTED' && (
          <Note tone="red">
            {L('The buyer reported a problem. The admin will call you.', 'కొనుగోలుదారు సమస్య చెప్పారు. అడ్మిన్ మీకు కాల్ చేస్తారు.')}
          </Note>
        )}

        <p className="text-center text-[11px] text-stone-400">
          {L(
            'Never share your password. Share only the order codes, on the call or at the farm.',
            'పాస్‌వర్డ్ ఎవరికీ చెప్పకండి. ఆర్డర్ కోడ్‌లు మాత్రమే, కాల్‌లో లేదా పొలంలో చెప్పండి.',
          )}
        </p>
      </div>
    </AppFrame>
  )
}
