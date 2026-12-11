import { Link } from 'react-router-dom'
import { CROP_BY_ID, unitLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Empty, ScreenHeader, StatusPill } from '../../components/ui'
import { money, shortDate } from '../../lib/format'

export default function MyOrders() {
  const { state, user } = useApp()
  const L = useL()
  const orders = state.orders.filter((o) => o.buyerId === user?.id)

  return (
    <AppFrame>
      <ScreenHeader title={L('My orders', 'నా ఆర్డర్లు')} subtitle={L('Confirmed deals and past purchases', 'ఖరారైన డీల్స్, పాత కొనుగోళ్లు')} />
      <div className="flex-1 space-y-2.5 px-4 py-4">
        {orders.map((o) => {
          const crop = CROP_BY_ID[o.cropId]
          const seller = state.users.find((u) => u.id === o.sellerId)
          const listing = state.listings.find((l) => l.id === o.listingId)
          return (
            <Link key={o.id} to={`/b/order/${o.id}`} className="card flex gap-3 p-3">
              <img src={listing?.photos[0] ?? '/crops/gaddi.jpg'} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
                  <StatusPill status={o.status} />
                </div>
                <p className="mt-0.5 text-xs text-stone-500">
                  {o.qty} {unitLabel(o.unit, state.lang)} · {seller?.name}
                </p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-stone-400">
                  <span>{o.ref} · {shortDate(o.createdAt, state.lang)}</span>
                  <span className="font-semibold text-stone-700">{money(o.total)}</span>
                </div>
              </div>
            </Link>
          )
        })}
        {orders.length === 0 && (
          <Empty
            emoji="🧺"
            title={L('No orders yet', 'ఇంకా ఆర్డర్లు లేవు')}
            text={L('Pick a crop near your village and send a request. It appears here after both sides confirm.', 'మీ ఊరి దగ్గర పంట ఎంచుకుని రిక్వెస్ట్ పంపండి. రెండు వైపులా ఖరారైన తర్వాత ఇక్కడ కనిపిస్తుంది.')}
            action={<Link to="/b" className="btn-primary">{(state.lang === 'te' ? 'పంటలు చూడండి' : 'Browse crops')}</Link>}
          />
        )}
      </div>
    </AppFrame>
  )
}
