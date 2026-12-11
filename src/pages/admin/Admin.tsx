import { useState } from 'react'
import { BadgeCheck, Check, Phone, ShieldCheck, X } from 'lucide-react'
import { CROP_BY_ID, VILLAGE_BY_ID, unitLabel, villageName } from '../../lib/data'
import { useApp, useL } from '../../lib/store'
import { AppFrame } from '../../components/AppFrame'
import { Empty, Note, ScreenHeader, StatusPill, cx } from '../../components/ui'
import { money, shortDate } from '../../lib/format'

type Tab = 'phones' | 'sellers' | 'orders'

export default function Admin() {
  const { state, verifyPhone, verifySeller, rejectSeller } = useApp()
  const L = useL()
  const [tab, setTab] = useState<Tab>('phones')
  const [message, setMessage] = useState('')

  const pendingPhones = state.users.filter((u) => !u.phoneVerified && u.roles.includes('BUYER'))
  const pendingSellers = state.users.filter((u) => u.sellerStatus === 'PENDING')
  const orders = state.orders

  return (
    <AppFrame>
      <ScreenHeader
        title={L('Admin', 'అడ్మిన్')}
        subtitle={L('Pilot verification and support', 'పైలట్ ధృవీకరణ, సహాయం')}
        right={<span className="grid h-9 w-9 place-items-center rounded-full bg-leaf-100 text-leaf-800"><ShieldCheck size={18} /></span>}
      />
      <div className="flex-1 px-4 py-4">
        <div className="grid grid-cols-3 gap-2">
          <Stat value={pendingPhones.length} label={L('Phones to check', 'ఫోన్లు')} />
          <Stat value={pendingSellers.length} label={L('Sellers to check', 'విక్రేతలు')} />
          <Stat value={orders.length} label={L('Orders', 'ఆర్డర్లు')} />
        </div>

        {message && <div className="mt-3"><Note tone="leaf">{message}</Note></div>}

        <div className="mt-4 flex gap-1 rounded-xl bg-stone-100 p-1">
          {([
            ['phones', L('Phones', 'ఫోన్లు')],
            ['sellers', L('Sellers', 'విక్రేతలు')],
            ['orders', L('Orders', 'ఆర్డర్లు')],
          ] as const).map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className={cx('flex-1 rounded-lg py-2 text-xs font-semibold', tab === key ? 'bg-white text-leaf-800 shadow-sm' : 'text-stone-500')}>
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
                        {state.lang === 'te' ? CROP_BY_ID[o.cropId]?.nameTe : CROP_BY_ID[o.cropId]?.nameEn} · {o.qty} {unitLabel(o.unit, state.lang)}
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
