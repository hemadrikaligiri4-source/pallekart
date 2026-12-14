import { useState } from 'react'
import { BadgeCheck, Check, ImagePlus, Pencil, Phone, Plus, ShieldCheck, Trash2, X } from 'lucide-react'
import { UNIT_LABEL, VILLAGE_BY_ID, unitLabel, villageName } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Btn, Empty, Field, Note, ScreenHeader, StatusPill, cx } from '../../components/ui'
import { money, shortDate } from '../../lib/format'
import { fileToDataUrl } from '../../lib/image'
import { priceBand } from '../../lib/listing'
import type { Unit } from '../../lib/types'

type Tab = 'phones' | 'sellers' | 'orders' | 'catalog'

const UNITS = Object.keys(UNIT_LABEL) as Unit[]

export default function Admin() {
  const {
    state,
    findCrop,
    addCategory,
    updateCategory,
    deleteCategory,
    addCrop,
    updateCrop,
    deleteCrop,
    verifyPhone,
    verifySeller,
    rejectSeller,
  } = useApp()
  const L = useL()
  const [tab, setTab] = useState<Tab>('phones')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const pendingPhones = state.users.filter((u) => !u.phoneVerified && u.roles.includes('BUYER'))
  const pendingSellers = state.users.filter((u) => u.sellerStatus === 'PENDING')
  const orders = state.orders

  const [catForm, setCatForm] = useState(false)
  const [editCatId, setEditCatId] = useState<string | null>(null)
  const [catNameEn, setCatNameEn] = useState('')
  const [catNameTe, setCatNameTe] = useState('')
  const [catNoteEn, setCatNoteEn] = useState('')
  const [catNoteTe, setCatNoteTe] = useState('')
  const [catImg, setCatImg] = useState('/crops/gaddi.jpg')

  const [cropForm, setCropForm] = useState(false)
  const [editCropId, setEditCropId] = useState<string | null>(null)
  const [cropCat, setCropCat] = useState(state.categories[0]?.id ?? '')
  const [cropNameEn, setCropNameEn] = useState('')
  const [cropNameTe, setCropNameTe] = useState('')
  const [cropUnits, setCropUnits] = useState<Unit[]>(['kg'])
  const [cropPrice, setCropPrice] = useState('100')
  const [cropPriceUnit, setCropPriceUnit] = useState<Unit>('kg')
  const [cropMin, setCropMin] = useState('')
  const [cropMax, setCropMax] = useState('')

  function note(ok: string, bad = '') {
    setMessage(ok)
    setError(bad)
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return
    try {
      const url = await fileToDataUrl(file)
      setCatImg(url)
    } catch {
      note('', L('Could not read the photo. Use a JPG or PNG file.', 'ఫోటో చదవలేకపోయాం. JPG లేదా PNG ఫైల్ వాడండి.'))
    }
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function clearCategoryForm() {
    setEditCatId(null)
    setCatNameEn('')
    setCatNameTe('')
    setCatNoteEn('')
    setCatNoteTe('')
    setCatImg('/crops/gaddi.jpg')
  }

  function openCategoryForm() {
    if (catForm) {
      clearCategoryForm()
      setCatForm(false)
      return
    }
    clearCategoryForm()
    setCropForm(false)
    setCatForm(true)
    scrollTop()
  }

  function startEditCategory(id: string) {
    const cat = state.categories.find((c) => c.id === id)
    if (!cat) return
    setEditCatId(cat.id)
    setCatNameEn(cat.nameEn)
    setCatNameTe(cat.nameTe)
    setCatNoteEn(cat.noteEn)
    setCatNoteTe(cat.noteTe)
    setCatImg(cat.img)
    setCropForm(false)
    setCatForm(true)
    scrollTop()
  }

  function saveCategory() {
    try {
      if (!catNameEn.trim() || !catNameTe.trim()) throw new Error(L('Enter the category name in both languages.', 'వర్గం పేరు రెండు భాషల్లో రాయండి.'))
      const payload = {
        nameEn: catNameEn.trim(),
        nameTe: catNameTe.trim(),
        noteEn: catNoteEn.trim() || catNameEn.trim(),
        noteTe: catNoteTe.trim() || catNameTe.trim(),
        img: catImg || '/crops/gaddi.jpg',
      }
      if (editCatId) {
        updateCategory(editCatId, payload)
        note(`${payload.nameTe} ${L('category updated', 'వర్గం మార్చారు')}`)
      } else {
        addCategory(payload)
        note(`${payload.nameTe} ${L('category added', 'వర్గం చేర్చారు')}`)
      }
      clearCategoryForm()
      setCatForm(false)
    } catch (e) {
      note('', (e as Error).message)
    }
  }

  function removeCategory(id: string) {
    if (state.categories.length === 1) {
      note('', L('Keep at least one category.', 'కనీసం ఒక వర్గం ఉండాలి.'))
      return
    }
    if (id === editCatId) {
      clearCategoryForm()
      setCatForm(false)
    }
    try {
      deleteCategory(id)
      note(L('Category removed', 'వర్గం తొలగించారు'))
    } catch {
      note('', L('Remove the crops in this category first.', 'ముందు ఈ వర్గంలోని పంటలను తొలగించండి.'))
    }
  }

  function toggleCropUnit(u: Unit) {
    const next = cropUnits.includes(u) ? cropUnits.filter((x) => x !== u) : [...cropUnits, u]
    setCropUnits(next)
    if (next.length > 0 && !next.includes(cropPriceUnit)) setCropPriceUnit(next[0])
  }

  function clearCropForm() {
    setEditCropId(null)
    setCropNameEn('')
    setCropNameTe('')
    setCropUnits(['kg'])
    setCropPrice('100')
    setCropPriceUnit('kg')
    setCropMin('')
    setCropMax('')
  }

  function openCropForm() {
    if (cropForm) {
      clearCropForm()
      setCropForm(false)
      return
    }
    clearCropForm()
    setCatForm(false)
    setCropForm(true)
    scrollTop()
  }

  function startEditCrop(id: string) {
    const crop = state.crops.find((c) => c.id === id)
    if (!crop) return
    setEditCropId(crop.id)
    setCropCat(crop.categoryId)
    setCropNameEn(crop.nameEn)
    setCropNameTe(crop.nameTe)
    setCropUnits(crop.units)
    setCropPrice(String(crop.priceHint))
    setCropPriceUnit(crop.priceUnit)
    setCropMin(crop.priceMin ? String(crop.priceMin) : '')
    setCropMax(crop.priceMax ? String(crop.priceMax) : '')
    setCatForm(false)
    setCropForm(true)
    scrollTop()
  }

  function saveCrop() {
    try {
      if (!cropCat) throw new Error(L('Add a category first.', 'మొదట వర్గం చేర్చండి.'))
      if (!cropNameEn.trim() || !cropNameTe.trim()) throw new Error(L('Enter the crop name in both languages.', 'పంట పేరు రెండు భాషల్లో రాయండి.'))
      if (cropUnits.length === 0) throw new Error(L('Choose at least one unit.', 'కనీసం ఒక యూనిట్ ఎంచుకోండి.'))
      if (!cropUnits.includes(cropPriceUnit)) throw new Error(L('The price unit must be one of the crop units.', 'ధర యూనిట్ పంట యూనిట్లలో ఒకటి అయి ఉండాలి.'))
      if (!Number(cropPrice) || Number(cropPrice) <= 0) throw new Error(L('Enter a price.', 'ధర రాయండి.'))
      const auto = priceBand({ priceHint: Number(cropPrice) })
      const min = cropMin.trim() ? Number(cropMin) : auto.min
      const max = cropMax.trim() ? Number(cropMax) : auto.max
      if (!min || min <= 0 || !max || max <= min)
        throw new Error(L('The highest seller price must be more than the lowest price.', 'విక్రేత పెట్టగల గరిష్ఠ ధర కనిష్ఠ ధర కంటే ఎక్కువ ఉండాలి.'))
      const payload = {
        categoryId: cropCat,
        nameEn: cropNameEn.trim(),
        nameTe: cropNameTe.trim(),
        aliases: [cropNameEn.trim().toLowerCase()],
        units: cropUnits,
        priceHint: Number(cropPrice),
        priceUnit: cropPriceUnit,
        priceMin: min,
        priceMax: max,
      }
      if (editCropId) {
        updateCrop(editCropId, payload)
        note(`${payload.nameTe} ${L('crop updated', 'పంట మార్చారు')}`)
      } else {
        addCrop(payload)
        note(`${payload.nameTe} ${L('crop added', 'పంట చేర్చారు')}`)
      }
      clearCropForm()
      setCropForm(false)
    } catch (e) {
      note('', (e as Error).message)
    }
  }

  function removeCrop(id: string) {
    const used =
      state.listings.some((l) => l.cropId === id) ||
      state.requests.some((r) => r.cropId === id) ||
      state.orders.some((o) => o.cropId === id)
    if (used) {
      note('', L('A listing or order uses this crop. Remove that first.', 'ఈ పంటతో లిస్టింగ్ లేదా ఆర్డర్ ఉంది. ముందు దాన్ని తీసేయండి.'))
      return
    }
    if (id === editCropId) {
      clearCropForm()
      setCropForm(false)
    }
    try {
      deleteCrop(id)
      note(L('Crop removed', 'పంట తొలగించారు'))
    } catch {
      note('', L('Could not remove this crop.', 'ఈ పంటను తొలగించలేకపోయాం.'))
    }
  }

  return (
    <AppFrame>
      <ScreenHeader
        title={L('Admin', 'అడ్మిన్')}
        subtitle={L('Verification, catalog and support', 'ధృవీకరణ, కేటలాగ్, సహాయం')}
        right={<span className="grid h-9 w-9 place-items-center rounded-full bg-leaf-100 text-leaf-800"><ShieldCheck size={18} /></span>}
      />
      <div className="flex-1 px-4 py-4">
        <div className="grid grid-cols-3 gap-2">
          <Stat value={pendingPhones.length} label={L('Phones to check', 'ఫోన్లు')} />
          <Stat value={pendingSellers.length} label={L('Sellers to check', 'విక్రేతలు')} />
          <Stat value={orders.length} label={L('Orders', 'ఆర్డర్లు')} />
        </div>

        {message && <div className="mt-3"><Note tone="leaf">{message}</Note></div>}
        {error && <div className="mt-3"><Note tone="amber">{error}</Note></div>}

        <div className="mt-4 flex gap-1 overflow-x-auto rounded-xl bg-stone-100 p-1">
          {([
            ['phones', L('Phones', 'ఫోన్లు')],
            ['sellers', L('Sellers', 'విక్రేతలు')],
            ['orders', L('Orders', 'ఆర్డర్లు')],
            ['catalog', L('Catalog', 'కేటలాగ్')],
          ] as const).map(([key, label]) => (
            <button key={key} onClick={() => { setTab(key); setError('') }} className={cx('flex-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold', tab === key ? 'bg-white text-leaf-800 shadow-sm' : 'text-stone-500')}>
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2.5 pb-4">
          {tab === 'phones' && (
            <>
              {pendingPhones.map((u) => (
                <div key={u.id} className="card p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{u.name}</p>
                      <p className="text-xs text-stone-500">
                        +91 {u.phone} · {villageName(VILLAGE_BY_ID[u.villageId], state.lang)}
                      </p>
                    </div>
                    <StatusPill status="PENDING" />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <a href={`tel:+91${u.phone}`} className="btn-ghost flex-1 py-2 text-xs">
                      <Phone size={13} /> {L('Call', 'కాల్')}
                    </a>
                    <button
                      onClick={() => { verifyPhone(u.id); setMessage(`${u.name} ${L('verified', 'ధృవీకరించారు')}`) }}
                      className="btn-soft flex-1 py-2 text-xs"
                    >
                      <Check size={13} /> {L('Verify phone', 'ఫోన్ ధృవీకరించు')}
                    </button>
                  </div>
                </div>
              ))}
              {pendingPhones.length === 0 && <Empty emoji="✅" title={L('No phones pending', 'పెండింగ్ ఫోన్లు లేవు')} text={L('New signups appear here for a verification call.', 'కొత్త సైనప్‌లు ధృవీకరణ కాల్ కోసం ఇక్కడ కనిపిస్తాయి.')} />}
            </>
          )}

          {tab === 'sellers' && (
            <>
              {pendingSellers.map((u) => (
                <div key={u.id} className="card p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{u.name}</p>
                      <p className="text-xs text-stone-500">+91 {u.phone} · {villageName(VILLAGE_BY_ID[u.villageId], state.lang)}</p>
                      <p className="text-[11px] text-stone-400">{L('Joined', 'చేరారు')} {shortDate(u.createdAt, state.lang)}</p>
                    </div>
                    <StatusPill status="PENDING" />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => { verifySeller(u.id); setMessage(`${u.name} ${L('approved as seller', 'విక్రేతగా ఆమోదించారు')}`) }} className="btn-soft flex-1 py-2 text-xs">
                      <BadgeCheck size={13} /> {L('Approve', 'ఆమోదించు')}
                    </button>
                    <button onClick={() => { rejectSeller(u.id); setMessage(`${u.name} ${L('rejected', 'తిరస్కరించారు')}`) }} className="btn-danger flex-1 py-2 text-xs">
                      <X size={13} /> {L('Reject', 'తిరస్కరించు')}
                    </button>
                  </div>
                </div>
              ))}
              {pendingSellers.length === 0 && <Empty emoji="🌾" title={L('No sellers pending', 'పెండింగ్ విక్రేతలు లేరు')} text={L('Call the farmer, check the village and the crop, then approve.', 'రైతుకు కాల్ చేయండి, ఊరు, పంట చెక్ చేసి ఆమోదించండి.')} />}
            </>
          )}

          {tab === 'orders' && (
            <>
              {orders.map((o) => (
                <div key={o.id} className="card p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{o.ref}</p>
                      <p className="text-xs text-stone-500">
                        {state.lang === 'te' ? findCrop(o.cropId)?.nameTe : findCrop(o.cropId)?.nameEn} · {o.qty} {unitLabel(o.unit, state.lang)}
                      </p>
                      <p className="text-[11px] text-stone-400">
                        {villageName(VILLAGE_BY_ID[o.villageId], state.lang)} · {money(o.total)} · {shortDate(o.createdAt, state.lang)}
                      </p>
                    </div>
                    <StatusPill status={o.status} />
                  </div>
                  {o.status === 'DISPUTED' && o.ticketId && (
                    <p className="mt-1.5 rounded-lg bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700">
                      {L('Ticket', 'టికెట్')} {o.ticketId} · {L('call both sides', 'ఇరువైపులా కాల్ చేయండి')}
                      {o.ticketNote && <span className="mt-0.5 block font-normal">{o.ticketNote}</span>}
                    </p>
                  )}
                </div>
              ))}
              {orders.length === 0 && <Empty emoji="📦" title={L('No orders yet', 'ఆర్డర్లు లేవు')} />}
            </>
          )}

          {tab === 'catalog' && (
            <>
              <Note>
                {L(
                  'Add categories and crops once. Buyers and sellers see them right away, with no code change.',
                  'వర్గాలు, పంటలు ఒకసారి చేర్చండి. కొనుగోలుదారులు, విక్రేతలకు వెంటనే కనిపిస్తాయి. కోడ్ మార్చాల్సిన అవసరం లేదు.',
                )}
              </Note>

              <div className="grid grid-cols-2 gap-2">
                <button onClick={openCategoryForm} className={cx('btn-soft py-2.5 text-xs', catForm && 'ring-2 ring-leaf-300')}>
                  <ImagePlus size={14} /> {L('New category', 'కొత్త వర్గం')}
                </button>
                <button onClick={openCropForm} className={cx('btn-ghost py-2.5 text-xs', cropForm && 'ring-2 ring-leaf-300')}>
                  <Plus size={14} /> {L('Add crop', 'పంట చేర్చు')}
                </button>
              </div>

              {catForm && (
                <div className="card space-y-2.5 p-3.5">
                  <p className="text-sm font-semibold">{editCatId ? L('Edit category', 'వర్గం మార్చు') : L('New category', 'కొత్త వర్గం')}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={L('English name', 'ఇంగ్లీష్ పేరు')}>
                      <input className="input" value={catNameEn} onChange={(e) => setCatNameEn(e.target.value)} placeholder="Pickles" />
                    </Field>
                    <Field label={L('Telugu name', 'తెలుగు పేరు')}>
                      <input className="input" value={catNameTe} onChange={(e) => setCatNameTe(e.target.value)} placeholder="పచ్చళ్లు" />
                    </Field>
                    <Field label={L('English note', 'ఇంగ్లీష్ వివరణ')}>
                      <input className="input" value={catNoteEn} onChange={(e) => setCatNoteEn(e.target.value)} placeholder="Mango, lemon" />
                    </Field>
                    <Field label={L('Telugu note', 'తెలుగు వివరణ')}>
                      <input className="input" value={catNoteTe} onChange={(e) => setCatNoteTe(e.target.value)} placeholder="మామిడి, నిమ్మ" />
                    </Field>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-dashed border-stone-300 p-2.5">
                    <img src={catImg} alt="" className="h-14 w-20 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <label className="btn-ghost cursor-pointer py-2 text-xs">
                        <ImagePlus size={13} /> {L('Photo', 'ఫోటో')}
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
                      </label>
                      <p className="mt-1 text-[10px] text-stone-400">{L('JPG or PNG. It is resized automatically.', 'JPG లేదా PNG. ఆటోమేటిక్‌గా చిన్నదవుతుంది.')}</p>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Btn onClick={saveCategory} className="py-2.5 text-xs">{editCatId ? L('Update category', 'వర్గం అప్‌డేట్ చేయి') : L('Save category', 'వర్గం సేవ్ చేయి')}</Btn>
                    <Btn variant="ghost" onClick={() => { setCatForm(false); clearCategoryForm() }} className="py-2.5 text-xs">{L('Cancel', 'వద్దు')}</Btn>
                  </div>
                </div>
              )}

              {cropForm && (
                <div className="card space-y-2.5 p-3.5">
                  <p className="text-sm font-semibold">{editCropId ? L('Edit crop', 'పంట మార్చు') : L('Add crop', 'పంట చేర్చు')}</p>
                  <Field label={L('Category', 'వర్గం')}>
                    <select className="input" value={cropCat} onChange={(e) => setCropCat(e.target.value)}>
                      {state.categories.map((c) => (
                        <option key={c.id} value={c.id}>{L(c.nameEn, c.nameTe)}</option>
                      ))}
                    </select>
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={L('English name', 'ఇంగ్లీష్ పేరు')}>
                      <input className="input" value={cropNameEn} onChange={(e) => setCropNameEn(e.target.value)} placeholder="Apple" />
                    </Field>
                    <Field label={L('Telugu name', 'తెలుగు పేరు')}>
                      <input className="input" value={cropNameTe} onChange={(e) => setCropNameTe(e.target.value)} placeholder="యాపిల్" />
                    </Field>
                  </div>
                  <div>
                    <p className="label">{L('Units sellers can use', 'విక్రేతలు వాడే యూనిట్లు')}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {UNITS.map((u) => (
                        <button key={u} onClick={() => toggleCropUnit(u)} className={cx('chip text-[11px]', cropUnits.includes(u) && 'chip-active')}>
                          {unitLabel(u, state.lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={L('Typical price (Rs)', 'సాధారణ ధర (రూ)')}>
                      <input className="input" inputMode="decimal" value={cropPrice} onChange={(e) => setCropPrice(e.target.value)} />
                    </Field>
                    <Field label={L('Price unit', 'ధర యూనిట్')}>
                      <select className="input" value={cropPriceUnit} onChange={(e) => setCropPriceUnit(e.target.value as Unit)}>
                        {cropUnits.map((u) => (
                          <option key={u} value={u}>{unitLabel(u, state.lang)}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={L('Lowest seller price', 'కనిష్ఠ ధర')}>
                      <input className="input" inputMode="decimal" value={cropMin} onChange={(e) => setCropMin(e.target.value)} placeholder={String(priceBand({ priceHint: Number(cropPrice) || 1 }).min)} />
                    </Field>
                    <Field label={L('Highest seller price', 'గరిష్ఠ ధర')}>
                      <input className="input" inputMode="decimal" value={cropMax} onChange={(e) => setCropMax(e.target.value)} placeholder={String(priceBand({ priceHint: Number(cropPrice) || 1 }).max)} />
                    </Field>
                  </div>
                  <p className="text-[11px] leading-relaxed text-stone-500">
                    {L(
                      'Sellers must set their price inside this range. Leave both empty for the automatic range (60% to 200% of the base price).',
                      'విక్రేతలు ఈ పరిధిలోనే ధర పెట్టాలి. రెండూ ఖాళీగా ఉంటే ఆటోమేటిక్ పరిధి (ఆధార ధరలో 60%–200%) వాడుతుంది.',
                    )}
                  </p>
                  <div className="grid gap-2">
                    <Btn onClick={saveCrop} className="py-2.5 text-xs">{editCropId ? L('Update crop', 'పంట అప్‌డేట్ చేయి') : L('Save crop', 'పంట సేవ్ చేయి')}</Btn>
                    <Btn variant="ghost" onClick={() => { setCropForm(false); clearCropForm() }} className="py-2.5 text-xs">{L('Cancel', 'వద్దు')}</Btn>
                  </div>
                </div>
              )}

              {state.categories.map((cat) => {
                const crops = state.crops.filter((c) => c.categoryId === cat.id)
                return (
                  <div key={cat.id} className="card p-3.5">
                    <div className="flex items-center gap-2.5">
                      <img src={cat.img} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{state.lang === 'te' ? cat.nameTe : cat.nameEn}</p>
                        <p className="truncate text-[11px] text-stone-500">
                          {state.lang === 'te' ? cat.nameEn : cat.nameTe} · {crops.length} {L('crops', 'పంటలు')}
                        </p>
                      </div>
                      <button onClick={() => startEditCategory(cat.id)} className="grid h-8 w-8 place-items-center rounded-full text-stone-400 hover:bg-leaf-50 hover:text-leaf-800" aria-label={L('Edit category', 'వర్గం మార్చు')}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => removeCategory(cat.id)} className="grid h-8 w-8 place-items-center rounded-full text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label={L('Remove category', 'వర్గం తొలగించు')}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {crops.map((c) => (
                        <span key={c.id} className="inline-flex items-center gap-1 rounded-full bg-stone-100 py-0.5 pl-2 pr-1 text-[11px] text-stone-700">
                          {state.lang === 'te' ? c.nameTe : c.nameEn}
                          <button onClick={() => startEditCrop(c.id)} className="grid h-4 w-4 place-items-center rounded-full text-stone-400 hover:bg-leaf-100 hover:text-leaf-800" aria-label={L('Edit crop', 'పంట మార్చు')}>
                            <Pencil size={9} />
                          </button>
                          <button onClick={() => removeCrop(c.id)} className="grid h-4 w-4 place-items-center rounded-full text-stone-400 hover:bg-red-100 hover:text-red-600" aria-label={L('Remove crop', 'పంట తొలగించు')}>
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                      {crops.length === 0 && <span className="text-[11px] text-stone-400">{L('No crops yet', 'పంటలు లేవు')}</span>}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>

        <p className="pb-2 text-center text-[11px] text-stone-400">
          {L('Every admin action is logged. Support staff see order terms and timestamps, not passwords.', 'ప్రతి అడ్మిన్ చర్య లాగ్ అవుతుంది. సపోర్ట్ సిబ్బందికి ఆర్డర్ వివరాలు, సమయాలు కనిపిస్తాయి, పాస్‌వర్డ్ కాదు.')}
        </p>
      </div>
    </AppFrame>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-2.5 text-center">
      <p className="text-xl font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-[10px] leading-tight text-stone-500">{label}</p>
    </div>
  )
}
