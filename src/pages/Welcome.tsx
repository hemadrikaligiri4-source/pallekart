import { Navigate, useNavigate } from 'react-router-dom'
import { Camera, HandCoins, Languages, Leaf, MapPin, ShieldCheck } from 'lucide-react'
import { useApp, useL } from '../lib/store'
import { homeFor } from '../lib/home'
import { Btn } from '../components/ui'

export default function Welcome() {
  const { state, setLang, user } = useApp()
  const L = useL()
  const nav = useNavigate()

  if (user) return <Navigate to={homeFor(user.activeRole)} replace />

  return (
    <div className="app-shell min-h-[100dvh]">
      <div className="relative h-[46vh] min-h-[300px] w-full overflow-hidden">
        <img src="/crops/gaddi.jpg" alt="Fresh green fodder bundle on a village farm" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-900/95 via-leaf-900/50 to-stone-900/30" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            <Leaf size={14} /> Village Agri Connect
          </span>
          <button
            onClick={() => setLang(state.lang === 'en' ? 'te' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"
          >
            <Languages size={14} /> {state.lang === 'en' ? 'తెలుగు' : 'English'}
          </button>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h1 className="text-3xl font-extrabold leading-tight text-white">
            {L('Direct from the farmer', 'రైతు నుంచి నేరుగా')}
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-leaf-50/90">
            {L(
              'Crops, gaddi, vegetables and fruits from villages near you. See the real photo, agree the price, get it delivered or pick it up.',
              'మీ ఊరి దగ్గర రైతుల నుంచి పంటలు, గడ్డి, కూరగాయలు, పండ్లు. నిజమైన ఫోటో చూసి, ధర మాట్లాడుకుని, ఇంటికి తెప్పించుకోండి లేదా పొలం నుంచి తీసుకోండి.',
            )}
          </p>
        </div>
      </div>

      <div className="-mt-5 flex flex-1 flex-col rounded-t-3xl bg-cream px-5 pb-6 pt-6">
        <div className="space-y-4">
          <Feature
            icon={<Camera size={18} />}
            title={L('Real photos, real stock', 'నిజమైన ఫోటోలు, నిజమైన స్టాక్')}
            text={L('Farmers post what they have today. Stock is checked again when you order.', 'రైతులు ఈరోజు ఉన్న సరుకును ఫోటోతో పెడతారు. మీరు ఆర్డర్ చేసినప్పుడు స్టాక్ మళ్లీ చెక్ చేస్తారు.')}
          />
          <Feature
            icon={<MapPin size={18} />}
            title={L('Your village, your radius', 'మీ ఊరు, మీ దూరం')}
            text={L('Find sellers within 5, 10 or 25 km. Exact farm pin comes after both sides confirm.', '5, 10 లేదా 25 కి.మీ లో విక్రేతలు. రెండు వైపులా ఖరారు అయ్యాకే ఖచ్చితమైన పొలం చిరునామా వస్తుంది.')}
          />
          <Feature
            icon={<HandCoins size={18} />}
            title={L('No middleman, no app money', 'దళారీలు లేరు, యాప్ డబ్బు తీసుకోదు')}
            text={L('Agree a price in the app. Pay the farmer directly by cash or UPI.', 'యాప్‌లో ధర ఖరారు చేయండి. రైతుకు నేరుగా నగదు లేదా UPI లో చెల్లించండి.')}
          />
        </div>

        <div className="mt-6 space-y-3">
          <Btn onClick={() => nav('/signup')}>{L('Create account', 'ఖాతా తెరవండి')}</Btn>
          <Btn variant="ghost" onClick={() => nav('/login')}>
            {L('I already have an account', 'నాకు ఖాతా ఉంది')}
          </Btn>
        </div>

        <div className="mt-5 rounded-2xl border border-dashed border-leaf-300 bg-leaf-50/60 p-3.5 text-xs leading-relaxed text-leaf-900">
          <p className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck size={14} /> {L('Pilot demo accounts', 'పైలట్ డెమో ఖాతాలు')}
          </p>
          <p className="mt-1 text-leaf-800/80">
            {L(
              'Buyer: 9000000055 · Seller: 9800000021 · Admin: 9000000000 · Password: demo1234',
              'కొనుగోలుదారు: 9000000055 · విక్రేత: 9800000021 · అడ్మిన్: 9000000000 · పాస్‌వర్డ్: demo1234',
            )}
          </p>
        </div>
        <p className="mt-4 text-center text-[11px] text-stone-400">
          {L('Pilot version · Guntur district', 'పైలట్ వెర్షన్ · గుంటూరు జిల్లా')}
        </p>
      </div>
    </div>
  )
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf-100 text-leaf-800">{icon}</div>
      <div>
        <p className="text-sm font-semibold text-stone-800">{title}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-stone-500">{text}</p>
      </div>
    </div>
  )
}
