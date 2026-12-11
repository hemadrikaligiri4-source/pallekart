import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlarmClock, ArrowRight, Layers, Package, Plus, RefreshCw, ShoppingBag } from 'lucide-react'
import { CROP_BY_ID, VILLAGE_BY_ID, unitLabel, villageLabel } from '../../lib/data'
import { freeQty, useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Empty, Note, StatusPill, cx } from '../../components/ui'
import { money, timeAgo } from '../../lib/format'

type Tab = 'requests' | 'listings' | 'orders'

export default function SellerHome() {
  const { state, user, switchRole, reconfirmListing, toggleListing } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [tab, setTab] = useState<Tab>('requests')
  if (!user) return null
  const village = VILLAGE_BY_ID[user.villageId]

  const requests = state.requests.filter(
    (r) => r.sellerId === user.id && ['REQUESTED', 'COUNTER_OFFERED', 'SELLER_ACCEPTED'].includes(r.status),
  )
  const listings = state.listings.filter((l) => l.sellerId === user.id)
  const orders = state.orders.filter((o) => o.sellerId === user.id)
  const completed = orders.filter((o) => o.status === 'COMPLETED').length

  return (
    <AppFrame>
      <div className="px-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-400">{L('Selling as', 'అమ్ముతున్నారు')}</p>
            <h1 className="text-xl font-extrabold leading-tight">{user.name}</h1>
            <p className="text-xs text-stone-500">
              {villageLabel(village, state.lang)} · {user.sellerStatus === 'VERIFIED' ? L('Verified farmer', 'ధృవీకరించిన రైతు') : L('Verification pending', 'ధృవీకరణ పెండింగ్')}
            </p>
          </div>
          {user.roles.includes('BUYER') && (
            <button onClick={() => { switchRole('BUYER'); nav('/b') }} className="chip text-xs">
              <ShoppingBag size={14} /> {L('Buying', 'కొనడం')}
            </button>
          )}
        </div>

        {user.sellerStatus !== 'VERIFIED' && (
          <div className="mt-3">
            <Note tone="amber">
              <span className="font-semibold">{L('Admin verification needed', 'అడ్మిన్ ధృవీకరణ కావాలి')}</span>
              <br />
              {L(
                'Your listings stay hidden until the admin calls you and verifies your farm. Keep your phone reachable.',
                'అడ్మిన్ కాల్ చేసి పొలం ధృవీకరించే వరకు మీ లిస్టింగ్‌లు కనిపించవు. ఫోన్ అందుబాటులో ఉంచండి.',
              )}
            </Note>
          </div>
        )}

        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat icon={<AlarmClock size={15} />} value={requests.length} label={L('Requests', 'రిక్వెస్ట్‌లు')} tone={requests.length > 0} />
          <Stat icon={<Layers size={15} />} value={listings.filter((l) => l.status === 'ACTIVE').length} label={L('Live crops', 'లైవ్ పంటలు')} />
          <Stat icon={<Package size={15} />} value={completed} label={L('Sold', 'అమ్మినవి')} />
        </div>

        <div className="mt-4 flex gap-1 rounded-xl bg-stone-100 p-1">
          {([
            ['requests', L('Requests', 'రిక్వెస్ట్')],
            ['listings', L('My crops', 'నా పంటలు')],
            ['orders', L('Orders', 'ఆర్డర్లు')],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cx('flex-1 rounded-lg py-2 text-xs font-semibold transition', tab === key ? 'bg-white text-leaf-800 shadow-sm' : 'text-stone-500')}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2.5 pb-4">
          {tab === 'requests' && (
            <>
              {requests.map((r) => {
                const crop = CROP_BY_ID[r.cropId]
                const buyer = state.users.find((u) => u.id === r.buyerId)
                return (
                  <Link key={r.id} to={`/s/request/${r.id}`} className="card block p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
                        <p className="text-xs text-stone-500">
                          {r.qty} {unitLabel(r.unit, state.lang)} · {buyer?.name}
                        </p>
                      </div>
                      <StatusPill status={r.status} />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-stone-500">
                      <span>{r.mode === 'PICKUP' ? L('Buyer collects', 'కొనుగోలుదారు తీసుకుంటారు') : L('You deliver', 'మీరు డెలివరీ')}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-leaf-800">
                        {L('Open', 'తెరవండి')} <ArrowRight size={12} />
                      </span>
                    </div>
                  </Link>
                )
              })}
              {requests.length === 0 && (
                <Empty
                  emoji="📥"
                  title={L('No new requests', 'కొత్త రిక్వెస్ట్‌లు లేవు')}
                  text={L('When a buyer near you sends a request, it appears here. Keep stock confirmed.', 'మీ ఊరి కొనుగోలుదారు రిక్వెస్ట్ పంపితే ఇక్కడ కనిపిస్తుంది. స్టాక్ ధృవీకరించి ఉంచండి.')}
                />
              )}
            </>
          )}

          {tab === 'listings' && (
            <>
              {listings.map((l) => {
                const crop = CROP_BY_ID[l.cropId]
                return (
                  <div key={l.id} className="card p-3">
                    <div className="flex gap-3">
                      <img src={l.photos[0]} alt="" className="h-16 w-16 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-sm font-semibold">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
                          <StatusPill status={l.status} />
                        </div>
                        <p className="text-xs text-stone-500">
                          {money(l.price)} / {unitLabel(l.unit, state.lang)} · {freeQty(l)} {L('free', 'ఉన్నాయి')}
                        </p>
                        <p className="mt-0.5 text-[11px] text-stone-400">
                          {L('Stock checked', 'స్టాక్ చెక్')} {timeAgo(l.stockConfirmedAt, state.lang)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => reconfirmListing(l.id)} className="btn-soft flex-1 py-2 text-xs">
                        <RefreshCw size={13} /> {L('Stock still there', 'స్టాక్ ఉంది')}
                      </button>
                      <button onClick={() => toggleListing(l.id)} className="btn-ghost flex-1 py-2 text-xs">
                        {l.status === 'ACTIVE' ? L('Pause', 'ఆపు') : L('Resume', 'కొనసాగించు')}
                      </button>
                    </div>
                  </div>
                )
              })}
              <Btn to="/s/add">
                <Plus size={16} /> {L('Add crop', 'పంట చేర్చండి')}
              </Btn>
              {listings.length === 0 && <Empty emoji="🌱" title={L('No crops listed', 'పంటలు పెట్టలేదు')} text={L('Add your first crop with a real photo.', 'నిజమైన ఫోటోతో మొదటి పంట చేర్చండి.')} />}
            </>
          )}

          {tab === 'orders' && (
            <>
              {orders.slice(0, 6).map((o) => {
                const crop = CROP_BY_ID[o.cropId]
                return (
                  <Link key={o.id} to={`/s/order/${o.id}`} className="card flex items-center gap-3 p-3">
                    <img src={state.listings.find((l) => l.id === o.listingId)?.photos[0] ?? '/crops/gaddi.jpg'} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{state.lang === 'te' ? crop?.nameTe : crop?.nameEn}</p>
                      <p className="text-[11px] text-stone-500">{o.ref} · {o.qty} {unitLabel(o.unit, state.lang)}</p>
                    </div>
                    <StatusPill status={o.status} />
                  </Link>
                )
              })}
              {orders.length === 0 && <Empty emoji="🧾" title={L('No orders yet', 'ఇంకా ఆర్డర్లు లేవు')} />}
              <Link to="/s/orders" className="block py-1 text-center text-xs font-semibold text-leaf-800">
                {L('See all orders', 'అన్ని ఆర్డర్లు')}
              </Link>
            </>
          )}
        </div>
      </div>
    </AppFrame>
  )
}

function Stat({ icon, value, label, tone }: { icon: React.ReactNode; value: number; label: string; tone?: boolean }) {
  return (
    <div className={cx('rounded-xl border p-2.5', tone ? 'border-amber-200 bg-amber-50' : 'border-stone-200 bg-white')}>
      <span className={cx('inline-flex items-center gap-1 text-xs', tone ? 'text-amber-700' : 'text-stone-400')}>{icon}</span>
      <p className="mt-0.5 text-lg font-extrabold leading-none">{value}</p>
      <p className="text-[10px] leading-tight text-stone-500">{label}</p>
    </div>
  )
}
