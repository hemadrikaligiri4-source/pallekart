import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, ChevronRight, Globe2, LogOut, Phone, RotateCcw, ShieldAlert, Sprout, Store, UserRound } from 'lucide-react'
import { VILLAGE_BY_ID, villageLabel } from '../lib/data'
import { useApp, useL } from '../lib/store'
import { AppFrame } from '../components/AppFrame'
import { Btn, Note, ScreenHeader, StatusPill } from '../components/ui'

export default function Profile() {
  const { state, user, setLang, switchRole, applySeller, logout, resetDemo } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)
  if (!user) return null
  const village = VILLAGE_BY_ID[user.villageId]

  return (
    <AppFrame>
      <ScreenHeader title={L('Profile', 'ప్రొఫైల్')} subtitle={L('One account. Buy or sell.', 'ఒకే ఖాతా. కొనండి లేదా అమ్మండి.')} />
      <div className="flex-1 space-y-3 px-4 py-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-leaf-700 text-lg font-bold text-white">
              {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold leading-tight">{user.name}</p>
              <p className="flex items-center gap-1.5 text-xs text-stone-500">
                <Phone size={12} /> +91 {user.phone}
                {user.phoneVerified && <BadgeCheck size={14} className="text-leaf-700" />}
              </p>
              <p className="text-xs text-stone-500">
                {villageLabel(village, state.lang)}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className={user.phoneVerified ? 'rounded-full bg-leaf-50 px-2.5 py-1 text-[11px] font-semibold text-leaf-800' : 'rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800'}>
              {user.phoneVerified ? L('Phone verified', 'ఫోన్ ధృవీకరించబడింది') : L('Phone not verified', 'ఫోన్ ధృవీకరణ లేదు')}
            </span>
            {user.roles.map((r) => (
              <span key={r} className="rounded-full bg-leaf-50 px-2.5 py-1 text-[11px] font-semibold text-leaf-800">
                {r === 'BUYER' ? L('Buyer', 'కొనుగోలుదారు') : r === 'SELLER' ? L('Seller', 'విక్రేత') : L('Admin', 'అడ్మిన్')}
              </span>
            ))}
            {user.sellerStatus !== 'NONE' && (
              <StatusPill status={user.sellerStatus} />
            )}
          </div>
          {!user.phoneVerified && (
            <div className="mt-3">
              <Note tone="amber">
                {L('Admin will call your number to verify it. Until then you can browse and order.', 'ధృవీకరణ కోసం అడ్మిన్ కాల్ చేస్తారు. అప్పటి వరకు మీరు చూడవచ్చు, ఆర్డర్ చేయవచ్చు.')}
              </Note>
            </div>
          )}
        </div>

        <div className="card divide-y divide-stone-100">
          <div className="flex items-center justify-between p-4">
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <Globe2 size={16} className="text-stone-400" /> {L('Language', 'భాష')}
            </span>
            <div className="flex gap-1.5">
              <button onClick={() => setLang('en')} className={`rounded-full px-3 py-1 text-xs font-semibold ${state.lang === 'en' ? 'bg-leaf-700 text-white' : 'bg-stone-100 text-stone-600'}`}>English</button>
              <button onClick={() => setLang('te')} className={`rounded-full px-3 py-1 text-xs font-semibold ${state.lang === 'te' ? 'bg-leaf-700 text-white' : 'bg-stone-100 text-stone-600'}`}>తెలుగు</button>
            </div>
          </div>

          {user.roles.includes('BUYER') && user.roles.includes('SELLER') && (
            <div className="flex items-center justify-between p-4">
              <span className="inline-flex items-center gap-2 text-sm font-medium">
                <UserRound size={16} className="text-stone-400" /> {L('Active role', 'ప్రస్తుత పాత్ర')}
              </span>
              <div className="flex gap-1.5">
                <button onClick={() => { switchRole('BUYER'); nav('/b') }} className={`rounded-full px-3 py-1 text-xs font-semibold ${user.activeRole === 'BUYER' ? 'bg-leaf-700 text-white' : 'bg-stone-100 text-stone-600'}`}>{L('Buying', 'కొనడం')}</button>
                <button onClick={() => { switchRole('SELLER'); nav('/s') }} className={`rounded-full px-3 py-1 text-xs font-semibold ${user.activeRole === 'SELLER' ? 'bg-leaf-700 text-white' : 'bg-stone-100 text-stone-600'}`}>{L('Selling', 'అమ్మడం')}</button>
              </div>
            </div>
          )}

          {user.roles.includes('SELLER') && (
            <button onClick={() => { switchRole('SELLER'); nav('/s') }} className="flex w-full items-center justify-between p-4 text-left">
              <span className="inline-flex items-center gap-2 text-sm font-medium">
                <Store size={16} className="text-stone-400" /> {L('My listings and requests', 'నా లిస్టింగ్‌లు, రిక్వెస్ట్‌లు')}
              </span>
              <ChevronRight size={16} className="text-stone-300" />
            </button>
          )}

          {!user.roles.includes('SELLER') && (
            <button onClick={applySeller} className="flex w-full items-center justify-between p-4 text-left">
              <span className="inline-flex items-center gap-2 text-sm font-medium">
                <Sprout size={16} className="text-leaf-700" /> {L('Become a seller', 'విక్రేత అవ్వండి')}
              </span>
              <ChevronRight size={16} className="text-stone-300" />
            </button>
          )}

          <a href="tel:+919000000000" className="flex items-center justify-between p-4">
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <ShieldAlert size={16} className="text-stone-400" /> {L('Pilot helpline', 'పైలట్ హెల్ప్‌లైన్')}
            </span>
            <span className="text-xs font-semibold text-leaf-800">+91 90000 00000</span>
          </a>
        </div>

        <div className="card p-4">
          <p className="text-xs leading-relaxed text-stone-500">
            {L(
              'Village Agri Connect pilot · Free-tier build · Guntur district. The app does not guarantee quality, run transport or hold money.',
              'Village Agri Connect పైలట్ · ఉచిత వెర్షన్ · గుంటూరు జిల్లా. యాప్ నాణ్యతకు హామీ ఇవ్వదు, రవాణా నడపదు, డబ్బు దగ్గర పెట్టుకోదు.',
            )}
          </p>
        </div>

        <Btn variant="ghost" onClick={() => { logout(); nav('/', { replace: true }) }}>
          <LogOut size={16} /> {L('Sign out', 'సైన్ అవుట్')}
        </Btn>

        {!confirmReset ? (
          <button onClick={() => setConfirmReset(true)} className="flex w-full items-center justify-center gap-1.5 py-2 text-[11px] text-stone-400">
            <RotateCcw size={12} /> {L('Reset demo data', 'డెమో డేటా రీసెట్')}
          </button>
        ) : (
          <div className="card border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">{L('Reset all demo data?', 'డెమో డేటా మొత్తం రీసెట్ చేయాలా?')}</p>
            <p className="mt-1 text-xs text-red-700">{L('This removes accounts you created and test orders. It restores the sample farmers.', 'మీరు తెరిచిన ఖాతాలు, టెస్ట్ ఆర్డర్లు తొలగిపోతాయి. నమూనా రైతులు తిరిగి వస్తారు.')}</p>
            <div className="mt-2 flex gap-2">
              <Btn variant="danger" onClick={() => { resetDemo(); nav('/', { replace: true }) }}>{L('Yes, reset', 'అవును, రీసెట్')}</Btn>
              <Btn variant="ghost" onClick={() => setConfirmReset(false)}>{L('No', 'కాదు')}</Btn>
            </div>
          </div>
        )}
        <div className="h-2" />
      </div>
    </AppFrame>
  )
}
