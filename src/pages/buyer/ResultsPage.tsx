import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { CROP_BY_ID, VILLAGE_BY_ID, unitLabel } from '../../lib/data'
import { freeQty, useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import ListingCard from '../../components/ListingCard'
import { Btn, Empty, ScreenHeader, cx } from '../../components/ui'
import { convertQty } from '../../lib/format'
import { distanceKm } from '../../lib/listing'

type Sort = 'CHEAP' | 'NEAR' | 'NEW'

export default function ResultsPage() {
  const { state, user } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [sort, setSort] = useState<Sort>('NEAR')
  const crop = CROP_BY_ID[state.draft.cropId ?? '']
  const villageId = state.draft.villageId ?? user?.villageId ?? 'v_rudrapur'
  const radius = state.draft.radius ?? 10
  const village = VILLAGE_BY_ID[villageId]

  const results = useMemo(() => {
    const rows = state.listings
      .filter((l) => {
        if (l.cropId !== crop?.id) return false
        if (l.status !== 'ACTIVE') return false
        if (freeQty(l) <= 0) return false
        const seller = state.users.find((u) => u.id === l.sellerId)
        if (!seller || seller.sellerStatus !== 'VERIFIED') return false
        const need = convertQty(state.draft.qty ?? 1, state.draft.unit ?? l.unit, l.unit, l.unitSpecKg)
        if (need == null || need > freeQty(l)) return false
        return distanceKm(villageId, l.villageId) <= radius
      })
      .map((l) => ({ l, km: distanceKm(villageId, l.villageId) }))
    rows.sort((a, b) =>
      sort === 'CHEAP'
        ? a.l.price - b.l.price
        : sort === 'NEW'
          ? new Date(b.l.stockConfirmedAt).getTime() - new Date(a.l.stockConfirmedAt).getTime()
          : a.km - b.km,
    )
    return rows
  }, [state.listings, state.users, state.draft, crop?.id, villageId, radius, sort])

  if (!crop)
    return (
      <AppFrame>
        <Empty title={L('Start again', 'మళ్లీ ప్రారంభించండి')} text={L('Pick a crop first.', 'మొదట పంట ఎంచుకోండి.')} action={<Btn to="/b">{L('Go home', 'హోమ్')}</Btn>} />
      </AppFrame>
    )

  return (
    <AppFrame>
      <ScreenHeader
        title={state.lang === 'te' ? crop.nameTe : crop.nameEn}
        subtitle={`${state.draft.qty} ${unitLabel(state.draft.unit ?? crop.priceUnit, state.lang)} · ${state.lang === 'te' ? village?.nameTe : village?.nameEn} · ${radius} ${L('km', 'కి.మీ')}`}
        back="/b/location"
        right={
          <Link to="/b/location" className="rounded-full border border-stone-200 bg-white p-2 text-stone-600" aria-label="Change location">
            <SlidersHorizontal size={16} />
          </Link>
        }
      />

      <div className="flex-1 px-4 py-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-stone-700">
            {results.length} {L('sellers', 'విక్రేతలు')}
          </p>
          <div className="flex gap-1.5">
            {([
              ['NEAR', L('Nearest', 'దగ్గర')],
              ['CHEAP', L('Cheapest', 'చవక')],
              ['NEW', L('Fresh stock', 'కొత్త స్టాక్')],
            ] as const).map(([key, label]) => (
              <button key={key} onClick={() => setSort(key)} className={cx('rounded-full px-2.5 py-1 text-[11px] font-semibold', sort === key ? 'bg-leaf-700 text-white' : 'bg-white text-stone-500 border border-stone-200')}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 space-y-2.5">
          {results.map(({ l }) => (
            <ListingCard key={l.id} listingId={l.id} fromVillageId={villageId} />
          ))}
        </div>

        {results.length === 0 && (
          <Empty
            emoji="🔍"
            title={L('No stock in this radius', 'ఈ దూరంలో స్టాక్ లేదు')}
            text={L('Try 25 km, or choose another crop. New stock is added daily.', '25 కి.మీ ప్రయత్నించండి, లేదా వేరే పంట ఎంచుకోండి. రోజూ కొత్త స్టాక్ వస్తుంది.')}
            action={
              <div className="space-y-2">
                <Btn onClick={() => nav('/b/location')}>{L('Change radius', 'దూరం మార్చండి')}</Btn>
                <Btn variant="ghost" onClick={() => nav('/b')}>{L('Pick another crop', 'వేరే పంట')}</Btn>
              </div>
            }
          />
        )}

        <p className="mt-4 pb-2 text-center text-[11px] leading-relaxed text-stone-400">
          {L(
            'Stock is confirmed by the farmer at accept time. Nothing is reserved until you tap Confirm.',
            'విక్రేత ఒప్పుకున్నప్పుడు స్టాక్ నిర్ధారిస్తారు. మీరు "ఖరారు" నొక్కే వరకు స్టాక్ రిజర్వ్ కాదు.',
          )}
        </p>
      </div>
    </AppFrame>
  )
}
