import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Check, Info } from 'lucide-react'
import { UNIT_LABEL, VILLAGES, unitLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Field, Note, ScreenHeader, cx } from '../../components/ui'
import { money } from '../../lib/format'
import { listingPriceBand } from '../../lib/listing'
import type { Unit } from '../../lib/types'

export default function AddCrop() {
  const { state, user, addListing } = useApp()
  const L = useL()
  const nav = useNavigate()
  const initialCat = state.categories.find((c) => state.crops.some((x) => x.categoryId === c.id))
  const initialCrop = state.crops.find((c) => c.categoryId === initialCat?.id)
  const [catId, setCatId] = useState(initialCat?.id ?? '')
  const [cropId, setCropId] = useState(initialCrop?.id ?? '')
  const [qty, setQty] = useState('60')
  const [unit, setUnit] = useState<Unit>(
    initialCrop && initialCrop.units.includes(initialCrop.priceUnit)
      ? initialCrop.priceUnit
      : initialCrop?.units[0] ?? 'kg',
  )
  const [spec, setSpec] = useState('12')
  const [price, setPrice] = useState(String(initialCrop?.priceHint ?? 80))
  const [negotiable, setNegotiable] = useState(true)
  const [villageId, setVillageId] = useState(user?.villageId ?? 'v_rudrapur')
  const [landmark, setLandmark] = useState('')
  const [harvest, setHarvest] = useState(new Date().toISOString().slice(0, 10))
  const [delivery, setDelivery] = useState(false)
  const [fee, setFee] = useState('300')
  const [maxKm, setMaxKm] = useState('10')
  const [loading, setLoading] = useState<'INCLUDED' | 'PAID'>('INCLUDED')
  const [error, setError] = useState('')

  const crops = state.crops.filter((c) => c.categoryId === catId)
  const crop = state.crops.find((c) => c.id === cropId)
  const cat = state.categories.find((c) => c.id === catId)
  const needsSpec = UNIT_LABEL[unit]?.needsSpec
  const band = listingPriceBand(crop, unit)
  const priceNum = Number(price)
  const sliderValue =
    band && priceNum >= band.min && priceNum <= band.max ? priceNum : band?.base ?? 1

  if (!user) return null
  const verified = user.sellerStatus === 'VERIFIED'

  function selectCategory(id: string) {
    setCatId(id)
    const first = state.crops.find((c) => c.categoryId === id)
    setCropId(first?.id ?? '')
    if (first) {
      const u = first.units.includes(first.priceUnit) ? first.priceUnit : first.units[0]
      setUnit(u)
      setPrice(String(first.priceHint))
    } else {
      setPrice('')
    }
  }

  function publish() {
    setError('')
    try {
      if (!verified) throw new Error(L('Admin must verify you first.', 'మొదట అడ్మిన్ మిమ్మల్ని ధృవీకరించాలి.'))
      if (!crop) throw new Error(L('Choose a crop.', 'పంట ఎంచుకోండి.'))
      if (!crop.units.includes(unit)) throw new Error(L('This unit is not allowed for the crop.', 'ఈ పంటకు ఈ యూనిట్ కుదరదు.'))
      if (!Number(qty) || Number(qty) <= 0) throw new Error(L('Enter the available quantity.', 'అందుబాటులో ఉన్న పరిమాణం రాయండి.'))
      if (!Number(price) || Number(price) <= 0) throw new Error(L('Enter the price.', 'ధర రాయండి.'))
      if (band && (Number(price) < band.min || Number(price) > band.max))
        throw new Error(
          L(
            `Set your price between ${money(band.min)} and ${money(band.max)} per ${unitLabel(unit, 'en')}.`,
            `మీ ధర ${money(band.min)} నుంచి ${money(band.max)} మధ్య ఉండాలి (ఒక ${unitLabel(unit, 'te')} కి).`,
          ),
        )
      if (needsSpec && (!Number(spec) || Number(spec) <= 0)) throw new Error(L('Say the weight of one unit (for example 1 bundle = 12 kg).', 'ఒక యూనిట్ బరువు చెప్పండి (ఉదా. 1 కట్ట = 12 కి.లో).'))
      if (!landmark.trim()) throw new Error(L('Add a landmark so the buyer can find the farm.', 'పొలం కనుగొనడానికి ఒక గుర్తు రాయండి.'))
      addListing({
        cropId: crop.id,
        qty: Number(qty),
        unit,
        unitSpecKg: needsSpec ? Number(spec) : undefined,
        price: Number(price),
        negotiable,
        villageId,
        landmark: landmark.trim(),
        harvestDate: harvest,
        deliveryEnabled: delivery,
        deliveryFee: Number(fee) || 0,
        deliveryMaxKm: Number(maxKm) || 10,
        loading,
        photo: cat?.img ?? '/crops/gaddi.jpg',
      })
      nav('/s', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <AppFrame>
      <ScreenHeader title={L('Add crop', 'పంట చేర్చండి')} subtitle={L('Real stock, real photo, clear unit', 'నిజమైన స్టాక్, నిజమైన ఫోటో, స్పష్టమైన యూనిట్')} back="/s" />
      <div className="flex-1 space-y-4 px-4 py-4">
        {!verified && (
          <Note tone="amber">
            {L('Your seller profile is not verified yet. You can fill the form, but you cannot publish.', 'మీ విక్రేత ప్రొఫైల్ ఇంకా ధృవీకరణ కాలేదు. ఫారం నింపవచ్చు, కానీ పబ్లిష్ చేయలేరు.')}
          </Note>
        )}

        <Field label={L('Category', 'వర్గం')}>
          <select className="input" value={catId} onChange={(e) => selectCategory(e.target.value)}>
            {state.categories.length === 0 && (
              <option value="">{L('No categories yet', 'ఇంకా వర్గాలు లేవు')}</option>
            )}
            {state.categories.map((c) => (
              <option key={c.id} value={c.id}>{L(c.nameEn, c.nameTe)}</option>
            ))}
          </select>
        </Field>

        <Field label={L('Crop', 'పంట')}>
          <select className="input" value={cropId} onChange={(e) => {
            const c = state.crops.find((x) => x.id === e.target.value)
            setCropId(e.target.value)
            if (c) {
              const u = c.units.includes(c.priceUnit) ? c.priceUnit : c.units[0]
              setUnit(u)
              setPrice(String(c.priceHint))
            }
          }}>
            {crops.length === 0 && (
              <option value="">{L('No crops in this category yet', 'ఈ వర్గంలో ఇంకా పంటలు లేవు')}</option>
            )}
            {crops.map((c) => (
              <option key={c.id} value={c.id}>{L(c.nameEn, c.nameTe)}</option>
            ))}
          </select>
        </Field>

        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-4 text-center">
          <img src={cat?.img} alt="" className="mx-auto h-20 w-28 rounded-lg object-cover" />
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
            <Camera size={14} /> {L('Photo of real stock', 'నిజమైన సరుకు ఫోటో')}
          </p>
          <p className="mt-0.5 text-[11px] text-stone-400">
            {L('Pilot: a category photo is attached. In the full app the camera photo uploads here (max 4).', 'పైలట్: వర్గ ఫోటో జోడించబడుతుంది. పూర్తి యాప్‌లో కెమెరా ఫోటో ఇక్కడ అప్‌లోడ్ అవుతుంది (గరిష్ఠం 4).')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={L('Quantity', 'పరిమాణం')}>
            <input className="input" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
          </Field>
          <Field label={L('Unit', 'యూనిట్')}>
            <select
              className="input"
              value={unit}
              onChange={(e) => {
                const u = e.target.value as Unit
                setUnit(u)
                // Price is per unit here. Reset it so the seller does not
                // reuse a crate price for a kg listing.
                if (crop) setPrice(u === crop.priceUnit ? String(crop.priceHint) : '')
              }}
            >
              {crop?.units.map((u) => (
                <option key={u} value={u}>{unitLabel(u, state.lang)}</option>
              ))}
            </select>
          </Field>
        </div>

        {needsSpec && (
          <Field label={L(`1 ${unitLabel(unit, 'en')} = how many kg?`, `1 ${unitLabel(unit, 'te')} = ఎన్ని కి.లో?`)} hint={L('The buyer sees this before ordering.', 'కొనుగోలుదారు ఆర్డర్ చేసే ముందు ఇది చూస్తారు.')}>
            <input className="input" inputMode="decimal" value={spec} onChange={(e) => setSpec(e.target.value)} />
          </Field>
        )}

        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-sm font-semibold">{L('Your price', 'మీ ధర')}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
            {L(
              'The app sets a base price. You decide the real price. Buyers can ask for a lower price if you mark it negotiable.',
              'యాప్ ఆధార ధర పెడుతుంది. నిజమైన ధర మీరే నిర్ణయించండి. మీరు "మాట్లాడుకోవచ్చు" ఎంచుకుంటే కొనుగోలుదారు తక్కువ ధర అడగవచ్చు.',
            )}
          </p>

          {band ? (
            <>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11px] text-stone-500">
                <span>{L('Base', 'ఆధారం')} <b className="text-stone-700">{money(band.base)}</b></span>
                <span>·</span>
                <span>
                  {L('You can set', 'మీరు పెట్టగలిగేది')}{' '}
                  <b className="text-stone-700">{money(band.min)} – {money(band.max)}</b> / {unitLabel(unit, state.lang)}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="shrink-0 text-[10px] text-stone-400">{money(band.min)}</span>
                <input
                  type="range"
                  className="h-1.5 w-full accent-leaf-700"
                  min={band.min}
                  max={band.max}
                  step={band.max > 2000 ? 10 : 1}
                  value={sliderValue}
                  onChange={(e) => setPrice(e.target.value)}
                  aria-label={L('Price slider', 'ధర స్లైడర్')}
                />
                <span className="shrink-0 text-[10px] text-stone-400">{money(band.max)}</span>
              </div>
            </>
          ) : (
            <p className="mt-2 text-[11px] text-stone-500">
              {L(
                `One ${unitLabel(unit, 'en')} has no fixed weight, so set your price for 1 ${unitLabel(unit, 'en')}.`,
                `ఒక ${unitLabel(unit, 'te')} కి ఖచ్చితమైన బరువు లేదు. 1 ${unitLabel(unit, 'te')} కి మీ ధర పెట్టండి.`,
              )}
            </p>
          )}

          <input
            className="input mt-3"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={L('Price per unit', 'యూనిట్ ధర')}
          />
          {needsSpec && Number(spec) > 0 && Number(price) > 0 && (
            <p className="mt-1.5 text-[11px] font-medium text-leaf-800">
              ≈ {money(Number(price) / Number(spec))} / {L('kg', 'కి.లో')}
            </p>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-600">
          <input type="checkbox" className="h-4 w-4 accent-leaf-700" checked={negotiable} onChange={(e) => setNegotiable(e.target.checked)} />
          {L('Price is negotiable', 'ధర మాట్లాడుకోవచ్చు')}
        </label>

        <Field label={L('Village', 'ఊరు')}>
          <select className="input" value={villageId} onChange={(e) => setVillageId(e.target.value)}>
            {VILLAGES.map((v) => (
              <option key={v.id} value={v.id}>
                {state.lang === 'te' ? `${v.nameTe} · ${v.nameEn}` : `${v.nameEn} · ${v.nameTe}`}
              </option>
            ))}
          </select>
        </Field>

        <Field label={L('Landmark near the farm', 'పొలం దగ్గర గుర్తు')} hint={L('Example: near the water tank, 2 km from the temple.', 'ఉదా: నీటి ట్యాంక్ దగ్గర, గుడి నుంచి 2 కి.మీ.')}>
          <input className="input" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder={L('Landmark', 'గుర్తు')} />
        </Field>

        <Field label={L('Harvest date', 'కోత తేదీ')}>
          <input type="date" className="input" value={harvest} onChange={(e) => setHarvest(e.target.value)} />
        </Field>

        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <label className="flex items-center justify-between">
            <span className="text-sm font-semibold">{L('I can deliver', 'నేను డెలివరీ చేయగలను')}</span>
            <button
              onClick={() => setDelivery((d) => !d)}
              className={cx('relative h-6 w-11 rounded-full transition', delivery ? 'bg-leaf-700' : 'bg-stone-300')}
              aria-label="Toggle delivery"
            >
              <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white transition', delivery ? 'left-[22px]' : 'left-0.5')} />
            </button>
          </label>
          {delivery ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label={L('Fee per trip (Rs)', 'ఛార్జీ (రూ)')}>
                <input className="input" inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} />
              </Field>
              <Field label={L('Max km', 'గరిష్ఠ కి.మీ')}>
                <input className="input" inputMode="decimal" value={maxKm} onChange={(e) => setMaxKm(e.target.value)} />
              </Field>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-stone-500">
              {L('Delivery is OFF by default. Buyers collect from the farm.', 'డెలివరీ డిఫాల్ట్‌గా ఆఫ్. కొనుగోలుదారు పొలం నుంచి తీసుకుంటారు.')}
            </p>
          )}
          <div className="mt-3">
            <p className="mb-1.5 text-xs font-medium text-stone-600">{L('Loading help', 'లోడింగ్ సహాయం')}</p>
            <div className="flex gap-2">
              {([
                ['INCLUDED', L('Included', 'ఉచితం')],
                ['PAID', L('Buyer pays', 'కొనుగోలుదారు చెల్లిస్తారు')],
              ] as const).map(([key, label]) => (
                <button key={key} onClick={() => setLoading(key)} className={cx('chip text-xs', loading === key && 'chip-active')}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-stone-100 p-3 text-[11px] leading-relaxed text-stone-500">
          <span className="inline-flex items-center gap-1 font-semibold text-stone-600"><Info size={12} /> {L('Preview', 'ప్రివ్యూ')}</span>
          <br />
          {state.lang === 'te' ? crop?.nameTe : crop?.nameEn} · {qty} {unitLabel(unit, state.lang)} · {money(Number(price) || 0)}/{unitLabel(unit, state.lang)}
          {needsSpec ? ` · 1 ${unitLabel(unit, state.lang)} ≈ ${spec || '?'} ${state.lang === 'te' ? 'కి.లో' : 'kg'}` : ''}
          <br />
          {L(`Bulk stock: ${qty || 0} ${unitLabel(unit, 'en')} available in this lot.`, `బల్క్ స్టాక్: ఈ లాట్‌లో ${qty || 0} ${unitLabel(unit, 'te')} ఉంది.`)}
          {band ? ` · ${L('price inside the fair range', 'ధర సరైన పరిధిలో ఉంది')}` : ''}
          <br />
          {delivery ? L(`Delivery Rs ${fee} within ${maxKm} km`, `డెలివరీ రూ ${fee}, ${maxKm} కి.మీ లోపు`) : L('Pickup only', 'తీసుకోవాలి')}
        </div>

        {error && <Note tone="red">{error}</Note>}

        <Btn onClick={publish} disabled={!verified}>
          <Check size={16} /> {L('Publish crop', 'పంట పబ్లిష్ చేయండి')}
        </Btn>
        <p className="pb-2 text-center text-[11px] text-stone-400">
          {L('Listing stays live for 7 days. Reconfirm stock to keep it visible.', 'లిస్టింగ్ 7 రోజులు లైవ్ ఉంటుంది. కనిపించాలంటే స్టాక్ మళ్లీ ధృవీకరించండి.')}
        </p>
      </div>
    </AppFrame>
  )
}
