import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { VILLAGE_BY_ID, unitLabel } from '../../lib/data'
import { freeQty, useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import ListingCard from '../../components/ListingCard'
import { Btn, Empty, ScreenHeader, cx } from '../../components/ui'
import { convertQty } from '../../lib/format'
import { distanceKm, perKgPrice } from '../../lib/listing'

type Sort = 'CHEAP' | 'NEAR' | 'NEW'

export default function ResultsPage() {
  const { state, user, findCrop, setDraft } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [sort, setSort] = useState<Sort>('NEAR')
  const crop = findCrop(state.draft.cropId)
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
        ? (perKgPrice(a.l) ?? a.l.price) - (perKgPrice(b.l) ?? b.l.price)
        : sort === 'NEW'
          ? new Date(b.l.stockConfirmedAt).getTime() - new Date(a.l.stockConfirmedAt).getTime()
          : a.km - b.km,
    )
    return rows
  }, [state.listings, state.users, state.draft, crop?.id, villageId, radius, sort])

  const near = useMemo(() => {
    const rows = state.listings
      .filter((l) => {
        if (l.cropId !== crop?.id || l.status !== 'ACTIVE' || freeQty(l) <= 0) return false
        return state.users.find((u) => u.id === l.sellerId)?.sellerStatus === 'VERIFIED'
      })
      .map((l) => ({ l, km: distanceKm(villageId, l.villageId) }))
      .sort((a, b) => a.km - b.km)
    const fit = rows.find(({ l }) => {
      const need = convertQty(state.draft.qty ?? 1, state.draft.unit ?? l.unit, l.unit, l.unitSpecKg)
      return need != null && need <= freeQty(l)
    })
    return { any: rows[0], fit }
  }, [state.listings, state.users, crop?.id, villageId, state.draft.qty, state.draft.unit])

  const canExtend = !!near.fit && near.fit.km > radius && near.fit.km <= 25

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
        subtitle={`${state.draft.qty ?? 1} ${unitLabel(state.draft.unit ?? crop.priceUnit, state.lang)} · ${state.lang === 'te' ? village?.nameTe : village?.nameEn} · ${radius} ${L('km', 'కి.మీ')}`}
        back="/b/location"
        right={
          <Link to="/b/location" className="rounded-full border border-stone-200 bg-white p-2 text-stone-600" aria-label="Change location">
            <SlidersHorizontal size={16} />
          </Link>
        }
      />

      <div className="flex-1 px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-stone-700">
            {results.length} {L('sellers', 'విక్రేతలు')}
          </p>
          <div className="flex flex-wrap gap-1.5">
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
            title={
              near.any && !near.fit
                ? L(
                    `Not enough ${crop.nameEn} for ${state.draft.qty ?? 1} ${unitLabel(state.draft.unit ?? crop.priceUnit, 'en')}`,
                    `${state.draft.qty ?? 1} ${unitLabel(state.draft.unit ?? crop.priceUnit, 'te')} కి సరిపడా ${crop.nameTe} లేదు`,
                  )
                : L(
                    `No ${crop.nameEn} within ${radius} km`,
                    `${radius} కి.మీ లోపు ${crop.nameTe} అందుబాటులో లేదు`,
                  )
            }
            text={
              near.fit
                ? L(
                    `Nearest stock is in ${VILLAGE_BY_ID[near.fit.l.villageId]?.nameEn}, about ${near.fit.km} km away.`,
                    `దగ్గరి స్టాక్ ${VILLAGE_BY_ID[near.fit.l.villageId]?.nameTe} లో, సుమారు ${near.fit.km} కి.మీ దూరంలో ఉంది.`,
                  )
                : near.any
                  ? L(
                      'The nearest seller does not have enough stock for your quantity.',
                      'దగ్గరి విక్రేత దగ్గర మీకు కావాల్సినంత స్టాక్ లేదు.',
                    )
                  : L('No seller has this crop now. New stock is added daily.', 'ఇప్పుడు ఎవరి దగ్గరా ఈ పంట లేదు. రోజూ కొత్త స్టాక్ వస్తుంది.')
            }
            action={
              <div className="space-y-2">
                {canExtend && (
                  <Btn
                    onClick={() => {
                      setDraft({ radius: Math.min(25, Math.ceil(near.fit!.km / 5) * 5) })
                    }}
                  >
                    {L('Show nearest stock', 'దగ్గరి స్టాక్ చూపించు')}
                  </Btn>
                )}
                {near.any && !near.fit && (
                  <Btn onClick={() => nav(`/b/qty/${crop.id}`)}>{L('Reduce quantity', 'పరిమాణం తగ్గించు')}</Btn>
                )}
                <Btn variant="ghost" onClick={() => nav('/b/location')}>{L('Change location or radius', 'ఊరు లేదా దూరం మార్చండి')}</Btn>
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
