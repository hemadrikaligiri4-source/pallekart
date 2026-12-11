import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Compass, MapPin, Search } from 'lucide-react'
import { VILLAGES } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, ScreenHeader, cx } from '../../components/ui'
import { distanceKm } from '../../lib/listing'

export default function LocationPage() {
  const { state, user, setDraft } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [villageId, setVillageId] = useState(state.draft.villageId ?? user?.villageId ?? 'v_rudrapur')
  const [radius, setRadius] = useState(state.draft.radius ?? 10)
  const [q, setQ] = useState('')

  const from = user?.villageId ?? 'v_rudrapur'
  const list = VILLAGES.filter((v) => {
    const needle = q.trim().toLowerCase()
    return !needle || v.nameEn.toLowerCase().includes(needle) || v.nameTe.includes(q.trim()) || v.mandal.toLowerCase().includes(needle)
  })

  return (
    <AppFrame>
      <ScreenHeader title={L('Where do you need it?', 'ఎక్కడ కావాలి?')} subtitle={L('Delivery village or your pickup village', 'డెలివరీ ఊరు లేదా మీరు తీసుకునే ఊరు')} back={`/b/qty/${state.draft.cropId}`} />
      <div className="flex flex-1 flex-col px-5 py-5 pb-40">
        <div className="rounded-2xl border border-leaf-200 bg-leaf-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-leaf-900">
            <Compass size={14} /> {L('Your saved village', 'మీ ఊరు')}
          </p>
          <p className="mt-1 text-lg font-bold text-leaf-900">
            {state.lang === 'te'
              ? `${VILLAGES.find((v) => v.id === from)?.nameTe} · ${VILLAGES.find((v) => v.id === from)?.nameEn}`
              : `${VILLAGES.find((v) => v.id === from)?.nameEn} · ${VILLAGES.find((v) => v.id === from)?.nameTe}`}
          </p>
        </div>

        <div className="relative mt-4">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input className="input pl-10" placeholder={L('Search another village', 'వేరే ఊరు వెతకండి')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-0.5">
          {list.map((v) => (
            <button
              key={v.id}
              onClick={() => setVillageId(v.id)}
              className={cx(
                'flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition',
                villageId === v.id ? 'border-leaf-700 bg-leaf-50' : 'border-stone-200 bg-white',
              )}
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
              </div>
              {villageId === v.id && <span className="h-2.5 w-2.5 rounded-full bg-leaf-700" />}
            </button>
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
              'Public pages show the village and an approximate distance only. The exact farm pin and phone number appear after both sides confirm the order.',
              'పబ్లిక్ పేజీలో ఊరు, సుమారు దూరం మాత్రమే కనిపిస్తాయి. రెండు వైపులా ఖరారు అయ్యాకే పొలం చిరునామా, ఫోన్ నంబర్ కనిపిస్తాయి.',
            )}
          </Note>
        </div>

        <div className="mt-auto pt-8">
          <Btn
            onClick={() => {
              setDraft({ villageId, radius })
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
