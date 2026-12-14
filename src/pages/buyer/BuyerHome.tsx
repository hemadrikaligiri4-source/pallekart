import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, Search, ShoppingBasket, Sprout, Truck, Wallet } from 'lucide-react'
import { useApp, useL } from '../../lib/store'
import { VILLAGE_BY_ID, unitLabel } from '../../lib/data'
import { AppFrame } from '../../components/AppFrame'
import ListingCard from '../../components/ListingCard'
import { distanceKm } from '../../lib/listing'
import { money } from '../../lib/format'
import { cx } from '../../components/ui'

export default function BuyerHome() {
  const { state, user, switchRole } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [q, setQ] = useState('')

  const village = VILLAGE_BY_ID[user?.villageId ?? 'v_rudrapur']

  const nearby = useMemo(() => {
    return state.listings
      .filter((l) => {
        const seller = state.users.find((u) => u.id === l.sellerId)
        return l.status === 'ACTIVE' && seller?.sellerStatus === 'VERIFIED' && l.qty - l.reservedQty > 0
      })
      .map((l) => ({ l, km: distanceKm(user?.villageId ?? 'v_rudrapur', l.villageId) }))
      .filter((x) => x.km <= 25)
      .sort((a, b) => a.km - b.km)
      .slice(0, 8)
  }, [state.listings, state.users, user?.villageId])

  const availableFor = (cropId: string) => {
    const rows = state.listings
      .filter((l) => {
        if (l.cropId !== cropId || l.status !== 'ACTIVE' || l.qty - l.reservedQty <= 0) return false
        return state.users.find((u) => u.id === l.sellerId)?.sellerStatus === 'VERIFIED'
      })
      .map((l) => ({ l, km: distanceKm(user?.villageId ?? 'v_rudrapur', l.villageId) }))
      .filter((x) => x.km <= 25)
      .sort((a, b) => a.km - b.km)
    const first = rows[0]
    return { count: rows.length, price: first?.l.price, unit: first?.l.unit, km: first?.km }
  }

  const matches = q.trim()
    ? state.crops
        .filter((c) => {
          const needle = q.trim().toLowerCase()
          return (
            c.nameEn.toLowerCase().includes(needle) ||
            c.nameTe.includes(q.trim()) ||
            c.aliases.some((a) => a.toLowerCase().includes(needle))
          )
        })
        .slice(0, 8)
    : []

  return (
    <AppFrame>
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between gap-2">
          <Link to="/profile" className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-stone-700">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf-100 text-leaf-800">
              <MapPin size={16} />
            </span>
            <span className="truncate">
              {state.lang === 'te' ? village?.nameTe : village?.nameEn}
              <span className="block text-[10px] font-normal text-stone-400">
                {state.lang === 'te' ? village?.mandalTe : village?.mandal} {L('mandal', 'మండలం')}
              </span>
            </span>
          </Link>
          {user?.roles.includes('SELLER') && (
            <button onClick={() => { switchRole('SELLER'); nav('/s') }} className="chip shrink-0 text-xs">
              <Sprout size={14} /> {L('Switch to selling', 'అమ్మకానికి మారండి')}
            </button>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-extrabold leading-tight text-stone-900">
          {L(`Namaskaram, ${user?.name.split(' ')[0]}`, `నమస్కారం, ${user?.name.split(' ')[0]}`)}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {L('What do you need from near your village?', 'మీ ఊరి దగ్గర ఏమి కావాలి?')}
        </p>

        <div className="relative mt-4">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            className="input rounded-2xl pl-10 pr-3 shadow-sm"
            placeholder={L('Search gaddi, vari, mokkajonna...', 'గడ్డి, వరి, మొక్కజొన్న వెతకండి...')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {matches.length > 0 && (
          <div className="card mt-2 divide-y divide-stone-100 overflow-hidden">
            {matches.map((c) => {
              const avail = availableFor(c.id)
              return (
                <button
                  key={c.id}
                  onClick={() => nav(`/b/qty/${c.id}`)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-stone-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {state.lang === 'te' ? c.nameTe : c.nameEn}
                    </span>
                    <span className={cx('text-[11px]', avail.count ? 'text-leaf-700' : 'text-stone-400')}>
                      {avail.price != null && avail.unit ? (
                        <>
                          {avail.count} {L('sellers', 'విక్రేతలు')} ·{' '}
                          {avail.km != null && avail.km < 1
                            ? L('in your village', 'మీ ఊరిలో')
                            : `${avail.km} ${L('km', 'కి.మీ')}`}{' '}
                          · {money(avail.price)}/{unitLabel(avail.unit, state.lang)}
                        </>
                      ) : (
                        L('Not available nearby', 'దగ్గర ఎక్కడా అందుబాటులో లేదు')
                      )}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-stone-500">
                    {money(c.priceHint)}/{unitLabel(c.priceUnit, state.lang)}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between">
          <h2 className="section-title">{L('Pick a crop', 'పంట ఎంచుకోండి')}</h2>
          <span className="text-xs text-stone-400">{L('Photos from real farms', 'నిజమైన పొలాల ఫోటోలు')}</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {state.categories.map((cat) => (
            <Link key={cat.id} to={`/b/category/${cat.id}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-200">
              <img src={cat.img} alt={cat.nameEn} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-2.5">
                <p className="text-[13px] font-bold leading-tight text-white">{state.lang === 'te' ? cat.nameTe : cat.nameEn}</p>
                <p className="text-[10px] text-white/70">{state.lang === 'te' ? cat.nameEn : cat.nameTe}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="section-title">{L('Nearby crops', 'దగ్గరి పంటలు')}</h2>
          <button onClick={() => nav('/b/location')} className="inline-flex items-center gap-1 text-xs font-semibold text-leaf-800">
            {L('See all', 'అన్నీ చూడండి')} <ArrowRight size={13} />
          </button>
        </div>
        <div className="mt-3 space-y-2.5">
          {nearby.map(({ l }) => (
            <ListingCard key={l.id} listingId={l.id} fromVillageId={user?.villageId ?? 'v_rudrapur'} />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          <Step icon={<ShoppingBasket size={17} />} title={L('Choose', 'ఎంచుకోండి')} text={L('Crop + quantity', 'పంట + పరిమాణం')} />
          <Step icon={<Truck size={17} />} title={L('Transport', 'రవాణా')} text={L('Pickup or delivery', 'తీసుకోండి లేదా డెలివరీ')} />
          <Step icon={<Wallet size={17} />} title={L('Pay farmer', 'రైతుకు చెల్లించండి')} text={L('Cash or UPI', 'నగదు లేదా UPI')} />
        </div>

        <p className="mt-5 pb-3 text-center text-[11px] leading-relaxed text-stone-400">
          {L(
            'The app arranges the deal. It does not own the crops, run transport or hold money.',
            'యాప్ ఒప్పందం చేర్చుతుంది. పంటలు యాప్‌వి కావు, రవాణా నడపదు, డబ్బు దగ్గర పెట్టుకోదు.',
          )}
        </p>
      </div>
    </AppFrame>
  )
}

function Step({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className={cx('rounded-xl border border-stone-200 bg-white p-2.5 text-center')}>
      <div className="mx-auto mb-1 grid h-8 w-8 place-items-center rounded-lg bg-leaf-50 text-leaf-800">{icon}</div>
      <p className="text-[11px] font-semibold text-stone-800">{title}</p>
      <p className="text-[10px] leading-tight text-stone-500">{text}</p>
    </div>
  )
}
