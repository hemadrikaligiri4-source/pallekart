import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { unitLabel } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Empty } from '../../components/ui'
import { money as m } from '../../lib/format'

export default function CategoryPage() {
  const { catId } = useParams()
  const { state } = useApp()
  const L = useL()
  const cat = state.categories.find((c) => c.id === catId)
  const crops = state.crops.filter((c) => c.categoryId === catId)

  if (!cat) {
    return (
      <AppFrame>
        <Empty title="Category not found" action={<Link to="/b" className="btn-primary">Go home</Link>} />
      </AppFrame>
    )
  }

  return (
    <AppFrame>
      <div className="relative h-44">
        <img src={cat.img} alt={cat.nameEn} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/85 to-stone-900/10" />
        <Link to="/b" className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-stone-800 backdrop-blur" aria-label="Back">
          <ArrowLeft size={18} />
        </Link>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h1 className="text-2xl font-bold text-white">{state.lang === 'te' ? cat.nameTe : cat.nameEn}</h1>
          <p className="text-sm text-white/80">{L(cat.noteEn, cat.noteTe)}</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-4">
        <p className="text-xs text-stone-500">
          {L('Pick the exact crop. Next you choose quantity and unit.', 'సరైన పంట ఎంచుకోండి. తర్వాత పరిమాణం, యూనిట్ ఎంచుకుంటారు.')}
        </p>
        <div className="mt-3 divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {crops.map((c) => (
            <Link key={c.id} to={`/b/qty/${c.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-stone-50">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-50 text-lg">🌾</div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-stone-900">{state.lang === 'te' ? c.nameTe : c.nameEn}</p>
                <p className="text-xs text-stone-500">
                  {state.lang === 'te' ? c.nameEn : c.nameTe} · {c.units.map((u) => unitLabel(u, state.lang)).slice(0, 3).join(', ')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-stone-800">{m(c.priceHint)}</p>
                <p className="text-[10px] text-stone-400">/{unitLabel(c.priceUnit, state.lang)}</p>
              </div>
              <ChevronRight size={16} className="text-stone-300" />
            </Link>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-stone-400">
          {L('Prices shown are village averages. The seller sets the final price.', 'ఇవి ఊరి సగటు ధరలు. చివరి ధర విక్రేత నిర్ణయిస్తారు.')}
        </p>
      </div>
    </AppFrame>
  )
}
