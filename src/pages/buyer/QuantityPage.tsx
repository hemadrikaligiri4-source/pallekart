import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CalendarDays, Minus, Plus } from 'lucide-react'
import { CROP_BY_ID, UNIT_LABEL, unitLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Note, ScreenHeader, cx } from '../../components/ui'

function iso(offsetDays: number) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

export default function QuantityPage() {
  const { cropId } = useParams()
  const { state, setDraft } = useApp()
  const L = useL()
  const nav = useNavigate()
  const crop = CROP_BY_ID[cropId ?? '']
  const cat = crop ? state.lang === 'te' ? crop.nameTe : crop.nameEn : ''

  const [qty, setQty] = useState(state.draft.cropId === cropId ? state.draft.qty ?? 20 : 20)
  const [unit, setUnit] = useState(state.draft.cropId === cropId && state.draft.unit ? state.draft.unit : crop?.units[0] ?? 'kg')
  const [date, setDate] = useState(state.draft.neededDate ?? iso(0))

  if (!crop) return <AppFrame><div className="p-6">Crop not found</div></AppFrame>

  const needsSpec = UNIT_LABEL[unit]?.needsSpec

  return (
    <AppFrame>
      <ScreenHeader title={L('How much?', 'ఎంత కావాలి?')} subtitle={cat} back={`/b/category/${crop.categoryId}`} />
      <div className="flex flex-1 flex-col px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-leaf-100 text-2xl">🌾</div>
          <div>
            <p className="text-lg font-bold">{state.lang === 'te' ? crop.nameTe : crop.nameEn}</p>
            <p className="text-sm text-stone-500">
              {L('Typical price', 'సాధారణ ధర')} {new Intl.NumberFormat('en-IN').format(crop.priceHint)} / {unitLabel(crop.priceUnit, state.lang)}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-stone-200 bg-white px-4 py-6">
          <p className="text-center text-sm text-stone-500">{L('Quantity', 'పరిమాణం')}</p>
          <div className="mt-3 flex items-center justify-center gap-6">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="grid h-12 w-12 place-items-center rounded-full border border-stone-200 bg-cream text-stone-700 active:scale-95"
              aria-label="Less"
            >
              <Minus size={20} />
            </button>
            <div className="w-24 text-center">
              <span className="text-4xl font-extrabold tabular-nums">{qty}</span>
              <span className="block text-xs text-stone-500">{unitLabel(unit, state.lang)}</span>
            </div>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="grid h-12 w-12 place-items-center rounded-full border border-leaf-200 bg-leaf-50 text-leaf-800 active:scale-95"
              aria-label="More"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="mt-4 flex justify-center gap-2">
            {[unit === 'bundle' ? 10 : 1, unit === 'bundle' ? 20 : 5, unit === 'bundle' ? 50 : 10].map((n) => (
              <button key={n} onClick={() => setQty(n)} className="chip text-xs">
                {n}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 label">{L('Unit', 'యూనిట్')}</p>
        <div className="flex flex-wrap gap-2">
          {crop.units.map((u) => (
            <button key={u} onClick={() => setUnit(u)} className={cx('chip', unit === u && 'chip-active')}>
              {unitLabel(u, state.lang)}
            </button>
          ))}
        </div>

        {needsSpec && (
          <div className="mt-3">
            <Note tone="amber">
              {L(
                `1 ${unitLabel(unit, 'en')} has no fixed weight. The seller must say the weight, e.g. "1 bundle = about 12 kg". You will see it before you order.`,
                `1 ${unitLabel(unit, 'te')} కి ఖచ్చితమైన బరువు ఉండదు. విక్రేత బరువు చెప్పాలి, ఉదా. "1 కట్ట = సుమారు 12 కి.లో". ఆర్డర్ చేసే ముందు అది కనిపిస్తుంది.`,
              )}
            </Note>
          </div>
        )}

        <p className="mt-5 label">{L('When do you need it?', 'ఎప్పుడు కావాలి?')}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setDate(iso(0))} className={cx('chip', date === iso(0) && 'chip-active')}>
            {L('Today', 'ఈరోజు')}
          </button>
          <button onClick={() => setDate(iso(1))} className={cx('chip', date === iso(1) && 'chip-active')}>
            {L('Tomorrow', 'రేపు')}
          </button>
          <label className={cx('chip cursor-pointer', ![iso(0), iso(1)].includes(date) && 'chip-active')}>
            <CalendarDays size={14} />
            {L('Pick a date', 'తేదీ ఎంచుకోండి')}
            <input type="date" value={date} min={iso(0)} onChange={(e) => setDate(e.target.value)} className="sr-only" />
          </label>
        </div>

        <div className="mt-auto pt-8">
          <Btn
            onClick={() => {
              setDraft({ cropId: crop.id, qty, unit, neededDate: date })
              nav('/b/location')
            }}
          >
            {L('Next: where?', 'తర్వాత: ఎక్కడ?')}
          </Btn>
          <p className="mt-2 text-center text-[11px] text-stone-400">
            {L("You can change this before you send the request.", 'రిక్వెస్ట్ పంపే ముందు మార్చుకోవచ్చు.')}
          </p>
        </div>
      </div>
    </AppFrame>
  )
}
