import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Compass, Loader2, LocateFixed, MapPin, Navigation, Search, X } from 'lucide-react'
import { VILLAGES, VILLAGE_BY_ID, unitLabel } from '../../lib/data'
import { freeQty, useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, ScreenHeader, cx } from '../../components/ui'
import { distanceKm } from '../../lib/listing'
import { currentPosition, LocationError, nearestVillage, searchLandmarks, type Place, type Point } from '../../lib/location'
import { mapsLink, money } from '../../lib/format'
import type { Listing, Unit } from '../../lib/types'

function stockGroups(rows: Listing[]) {
  const groups = new Map<Unit, { free: number; price: number }>()
  rows.forEach((r) => {
    const g = groups.get(r.unit) ?? { free: 0, price: r.price }
    g.free += freeQty(r)
    g.price = Math.min(g.price, r.price)
    groups.set(r.unit, g)
  })
  return [...groups.entries()].map(([unit, g]) => ({ unit, ...g }))
}

export default function LocationPage() {
  const { state, user, setDraft, findCrop } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [villageId, setVillageId] = useState(state.draft.villageId ?? user?.villageId ?? 'v_rudrapur')
  const [radius, setRadius] = useState(state.draft.radius ?? 10)
  const [q, setQ] = useState('')
  const [showAll, setShowAll] = useState(false)

  const [point, setPoint] = useState<Point | null>(
    state.draft.lat != null && state.draft.lng != null ? { lat: state.draft.lat, lng: state.draft.lng } : null,
  )
  const [place, setPlace] = useState<string | null>(state.draft.landmark ?? null)
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const [placeQ, setPlaceQ] = useState('')
  const [places, setPlaces] = useState<Place[]>([])
  const [searching, setSearching] = useState(false)
  const [placeErr, setPlaceErr] = useState('')

  const from = user?.villageId ?? 'v_rudrapur'
  const crop = findCrop(state.draft.cropId)
  const savedVillage = VILLAGE_BY_ID[villageId] ?? VILLAGE_BY_ID[from]

  const stock: Record<string, Listing[]> = {}
  VILLAGES.forEach((v) => {
    stock[v.id] = state.listings.filter((l) => {
      if (l.cropId !== crop?.id || l.villageId !== v.id) return false
      if (l.status !== 'ACTIVE' || freeQty(l) <= 0) return false
      return state.users.find((u) => u.id === l.sellerId)?.sellerStatus === 'VERIFIED'
    })
  })

  const withStock = VILLAGES.filter((v) => stock[v.id].length > 0)
  const source = showAll || withStock.length === 0 ? VILLAGES : withStock
  const list = source
    .filter((v) => {
      const needle = q.trim().toLowerCase()
      return !needle || v.nameEn.toLowerCase().includes(needle) || v.nameTe.includes(q.trim()) || v.mandal.toLowerCase().includes(needle)
    })
    .sort((a, b) => distanceKm(from, a.id) - distanceKm(from, b.id))

  const lang = state.lang
  const lat = point?.lat
  const lng = point?.lng
  useEffect(() => {
    const term = placeQ.trim()
    if (term.length < 3 || term === place) {
      setPlaces([])
      setPlaceErr('')
      setSearching(false)
      return
    }
    let stop = false
    const near = (lat != null && lng != null ? { lat, lng } : null) ?? VILLAGE_BY_ID[villageId] ?? VILLAGES[0]
    const timer = setTimeout(async () => {
      if (stop) return
      setSearching(true)
      setPlaceErr('')
      try {
        const rows = await searchLandmarks(term, near)
        if (!stop) setPlaces(rows)
      } catch {
        if (!stop) {
          setPlaces([])
          setPlaceErr(
            lang === 'te'
              ? 'గుర్తు వెతుకుడికి ఇంటర్నెట్ కావాలి. బదులుగా కింద ఊరు ఎంచుకోండి.'
              : 'Landmark search needs internet. Pick a village below instead.',
          )
        }
      } finally {
        if (!stop) setSearching(false)
      }
    }, 700)
    return () => {
      stop = true
      clearTimeout(timer)
    }
  }, [placeQ, place, lat, lng, villageId, lang])

  async function useGps() {
    setLocating(true)
    setLocMsg('')
    try {
      const p = await currentPosition()
      const near = nearestVillage(p)
      setPoint(p)
      setVillageId(near.village.id)
      setPlace(null)
      setPlaceQ('')
      setPlaces([])
      setDraft({ villageId: near.village.id, lat: p.lat, lng: p.lng, landmark: undefined })
      setLocMsg(
        L(
          `Location captured. Nearest village: ${near.village.nameEn}, ${near.km} km.`,
          `లొకేషన్ తీసుకున్నాం. దగ్గరి ఊరు: ${near.village.nameTe}, ${near.km} కి.మీ.`,
        ),
      )
    } catch (err) {
      const code = err instanceof LocationError ? err.code : 'UNAVAILABLE'
      setLocMsg(
        code === 'DENIED'
          ? L('Location permission is off. Allow it in the browser, or pick a village below.', 'లొకేషన్ అనుమతి లేదు. బ్రౌజర్‌లో అనుమతించండి, లేదా కింద ఊరు ఎంచుకోండి.')
          : L('Could not get the location. Pick a village or search a landmark below.', 'లొకేషన్ రాలేదు. కింద ఊరు లేదా గుర్తు ఎంచుకోండి.'),
      )
    } finally {
      setLocating(false)
    }
  }

  function choosePlace(p: Place) {
    const near = nearestVillage(p)
    setPoint({ lat: p.lat, lng: p.lng })
    setVillageId(near.village.id)
    setPlace(p.label)
    setPlaceQ(p.label)
    setPlaces([])
    setDraft({ villageId: near.village.id, lat: p.lat, lng: p.lng, landmark: p.label })
  }

  function clearPlace() {
    setPlace(null)
    setPlaceQ('')
    setPlaces([])
    setPoint(null)
    setDraft({ landmark: undefined, lat: undefined, lng: undefined })
  }

  function chooseVillage(id: string) {
    setVillageId(id)
    setPoint(null)
    setPlace(null)
    setPlaceQ('')
    setPlaces([])
    setDraft({ villageId: id, lat: undefined, lng: undefined, landmark: undefined })
  }

  return (
    <AppFrame>
      <ScreenHeader title={L('Where do you need it?', 'ఎక్కడ కావాలి?')} subtitle={L('Delivery village or your pickup village', 'డెలివరీ ఊరు లేదా మీరు తీసుకునే ఊరు')} back={crop ? `/b/qty/${crop.id}` : '/b'} />
      <div className="flex flex-1 flex-col px-5 py-5 pb-40">
        <div className="rounded-2xl border border-leaf-200 bg-leaf-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-leaf-900">
            <Compass size={14} /> {L('Your location', 'మీ లొకేషన్')}
          </p>
          <p className="mt-1 text-lg font-bold text-leaf-900">
            {state.lang === 'te'
              ? `${savedVillage?.nameTe} · ${savedVillage?.nameEn}`
              : `${savedVillage?.nameEn} · ${savedVillage?.nameTe}`}
          </p>
          {point && (
            <p className="mt-1 text-[11px] text-leaf-800">
              {L('Point', 'స్థానం')} {point.lat.toFixed(4)}, {point.lng.toFixed(4)} ·{' '}
              <a href={mapsLink(point.lat, point.lng)} target="_blank" rel="noreferrer" className="font-semibold underline">
                {L('open map', 'మ్యాప్ తెరవండి')}
              </a>
            </p>
          )}
          <button
            onClick={useGps}
            disabled={locating}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-leaf-700 px-3.5 py-2 text-xs font-semibold text-white disabled:bg-stone-300"
          >
            {locating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
            {locating ? L('Finding your location…', 'లొకేషన్ చూస్తున్నాం…') : L('Use my current location', 'నా లొకేషన్ వాడండి')}
          </button>
          {locMsg && <p className="mt-2 text-[11px] leading-relaxed text-leaf-900/80">{locMsg}</p>}
        </div>

        <p className="mt-4 label">{L('Search a landmark or shop', 'గుర్తు లేదా దుకాణం వెతకండి')}</p>
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            className="input pl-10 pr-10"
            placeholder={L('Temple, bus stand, rice mill…', 'గుడి, బస్ స్టాండ్, రైస్ మిల్లు…')}
            value={placeQ}
            onChange={(e) => setPlaceQ(e.target.value)}
          />
          {searching && <Loader2 size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-stone-400" />}
          {!searching && placeQ.length > 0 && (
            <button onClick={() => setPlaceQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400" aria-label="Clear">
              <X size={16} />
            </button>
          )}
        </div>

        {placeErr && <p className="mt-1 text-[11px] text-amber-700">{placeErr}</p>}

        {places.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {places.map((p, i) => (
              <button
                key={`${p.lat}-${p.lng}-${i}`}
                onClick={() => choosePlace(p)}
                className="flex w-full items-start gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-left"
              >
                <MapPin size={15} className="mt-0.5 shrink-0 text-leaf-700" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-stone-800">{p.label}</span>
                  <span className="block text-[11px] leading-snug text-stone-500">{p.detail}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {place && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-leaf-200 bg-leaf-50 px-3 py-2.5">
            <MapPin size={15} className="shrink-0 text-leaf-800" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-leaf-900">{place}</p>
              <p className="text-[11px] text-leaf-800/80">
                {L('Set as the delivery point.', 'డెలివరీ చోటుగా పెట్టాం.')}
              </p>
            </div>
            <button onClick={clearPlace} className="rounded-full p-1 text-leaf-800" aria-label="Remove landmark">
              <X size={16} />
            </button>
          </div>
        )}

        {crop && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2">
            <p className="text-[11px] text-stone-600">
              {showAll || withStock.length === 0
                ? L('Showing all villages.', 'అన్ని ఊళ్లు చూపిస్తున్నాం.')
                : L(`Showing only villages with ${crop.nameEn} stock.`, `${crop.nameTe} స్టాక్ ఉన్న ఊళ్లు మాత్రమే.`)}
            </p>
            {withStock.length > 0 && (
              <button onClick={() => setShowAll((s) => !s)} className="shrink-0 text-[11px] font-semibold text-leaf-800">
                {showAll ? L('Only with stock', 'స్టాక్ ఉన్నవి') : L('Show all', 'అన్నీ')}
              </button>
            )}
          </div>
        )}

        {crop && withStock.length === 0 && (
          <div className="mt-3">
            <Note tone="amber">
              {L(
                `${crop.nameEn} is not available in any nearby village now. Check again later, or pick another crop.`,
                `${crop.nameTe} ఇప్పుడు దగ్గరి ఊళ్లలో ఎక్కడా అందుబాటులో లేదు. తర్వాత చూడండి, లేదా వేరే పంట ఎంచుకోండి.`,
              )}
            </Note>
          </div>
        )}

        <div className="relative mt-4">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input className="input pl-10" placeholder={L('Search another village', 'వేరే ఊరు వెతకండి')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-0.5">
          {list.map((v) => (
            <div
              key={v.id}
              className={cx(
                'flex w-full items-center gap-1 rounded-xl border px-2 py-1.5 transition',
                villageId === v.id ? 'border-leaf-700 bg-leaf-50' : 'border-stone-200 bg-white',
              )}
            >
              <button
                onClick={() => chooseVillage(v.id)}
                className="flex min-w-0 flex-1 items-center gap-3 px-1.5 py-1.5 text-left"
              >
                <MapPin size={16} className={villageId === v.id ? 'text-leaf-700' : 'text-stone-400'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-800">
                    {state.lang === 'te' ? v.nameTe : v.nameEn}{' '}
                    <span className="font-normal text-stone-400">· {state.lang === 'te' ? v.nameEn : v.nameTe}</span>
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {state.lang === 'te' ? v.mandalTe : v.mandal} {L('mandal', 'మండలం')} ·{' '}
                    {distanceKm(from, v.id) < 1
                      ? L('your village', 'మీ ఊరు')
                      : `${distanceKm(from, v.id)} ${L('km', 'కి.మీ')} ${L('from you', 'మీ నుంచి')}`}
                  </p>
                  {crop && (
                    <div className="mt-0.5 flex flex-wrap gap-1 text-[11px] font-medium text-leaf-800">
                      {stock[v.id].length ? (
                        stockGroups(stock[v.id]).map((g) => (
                          <span key={g.unit} className="rounded-md bg-leaf-50 px-1.5 py-0.5">
                            {g.free} {unitLabel(g.unit, state.lang)} · {money(g.price)}/{unitLabel(g.unit, state.lang)}
                          </span>
                        ))
                      ) : (
                        <span>{L('Not available here', 'ఇక్కడ అందుబాటులో లేదు')}</span>
                      )}
                    </div>
                  )}
                </div>
                {villageId === v.id && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-leaf-700" />}
              </button>
              <a
                href={mapsLink(v.lat, v.lng)}
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-leaf-800 hover:bg-leaf-100"
                aria-label={L('Open in Maps', 'మ్యాప్‌లో చూడండి')}
              >
                <Navigation size={15} />
              </a>
            </div>
          ))}
        </div>

        <p className="mt-5 label">{L('How far can sellers be?', 'విక్రేతలు ఎంత దూరం వరకు ఉండొచ్చు?')}</p>
        <div className="grid grid-cols-3 gap-2">
          {[5, 10, 25].map((r) => (
            <button key={r} onClick={() => setRadius(r)} className={cx('chip justify-center py-2.5', radius === r && 'chip-active')}>
              {r} {L('km', 'కి.మీ')}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <Note>
            {L(
              'The app uses your phone location only for distance. Public pages show the village and an approximate distance. The exact point and phone number appear after both sides confirm the order.',
              'యాప్ మీ ఫోన్ లొకేషన్ దూరం కోసమే వాడుతుంది. పబ్లిక్ పేజీలో ఊరు, సుమారు దూరం మాత్రమే కనిపిస్తాయి. రెండు వైపులా ఖరారు అయ్యాకే ఖచ్చితమైన చోటు, ఫోన్ నంబర్ కనిపిస్తాయి.',
            )}
          </Note>
        </div>

        <div className="mt-auto pt-8">
          <Btn
            onClick={() => {
              setDraft({ villageId, radius, landmark: place ?? undefined, lat: point?.lat, lng: point?.lng })
              nav('/b/results')
            }}
          >
            {L('Find sellers', 'విక్రేతలను చూడండి')}
          </Btn>
        </div>
      </div>
    </AppFrame>
  )
}
