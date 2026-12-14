import { Link } from 'react-router-dom'
import { unitLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Empty, ScreenHeader, StatusPill } from '../../components/ui'
import { money, shortDate } from '../../lib/format'

export default function SellerOrders() {
  const { state, user, findCrop } = useApp()
  const L = useL()
  const orders = state.orders.filter((o) => o.sellerId === user?.id)

  return (
    <AppFrame>
      <ScreenHeader title={L('Orders', 'ఆర్డర్లు')} subtitle={L('Orders to confirm and deliver', 'ఖరారు చేయాల్సిన, డెలివరీ చేయాల్సిన ఆర్డర్లు')} back="/s" />
      <div className="flex-1 space-y-2.5 px-4 py-4">
        {orders.map((o) => {
          const crop = findCrop(o.cropId)
          const buyer = state.users.find((u) => u.id === o.buyerId)
          return (
            <Link key={o.id} to={`/s/order/${o.id}`} className="card block p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
                  <p className="text-xs text-stone-500">{buyer?.name} · {o.qty} {unitLabel(o.unit, state.lang)}</p>
                  <p className="text-[11px] text-stone-400">{o.ref} · {shortDate(o.createdAt, state.lang)}</p>
                </div>
                <div className="text-right">
                  <StatusPill status={o.status} />
                  <p className="mt-1 text-xs font-semibold text-stone-700">{money(o.total)}</p>
                </div>
              </div>
            </Link>
          )
        })}
        {orders.length === 0 && (
          <Empty
            emoji="🧾"
            title={L('No orders yet', 'ఇంకా ఆర్డర్లు లేవు')}
            text={L('Accept a buyer request. After the buyer confirms, the order appears here.', 'కొనుగోలుదారు రిక్వెస్ట్ ఒప్పుకోండి. వారు ఖరారు చేసిన తర్వాత ఆర్డర్ ఇక్కడ కనిపిస్తుంది.')}
            action={<Link to="/s" className="btn-primary">{L('See requests', 'రిక్వెస్ట్‌లు')}</Link>}
          />
        )}
      </div>
    </AppFrame>
  )
}
