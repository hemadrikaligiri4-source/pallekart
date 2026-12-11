import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useApp, useL } from '../lib/store'
import { VILLAGES } from '../lib/data'
import { Btn, Field, Note, ScreenHeader } from '../components/ui'

export default function Signup() {
  const { state, register } = useApp()
  const L = useL()
  const nav = useNavigate()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    password: '',
    confirm: '',
    villageId: 'v_rudrapur',
    role: 'BUY' as 'BUY' | 'SELL' | 'BOTH',
    terms: false,
    human: false,
  })
  const [error, setError] = useState('')
  const set = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      if (!form.terms) throw new Error(L('Please accept the terms and privacy rules.', 'నియమాలు, గోప్యతా విధానం అంగీకరించండి.'))
      if (!form.human) throw new Error(L('Please tick the "I am not a robot" box.', '"నేను రోబోట్ కాదు" బాక్స్ టిక్ చేయండి.'))
      if (form.password !== form.confirm) throw new Error(L('The two passwords do not match.', 'రెండు పాస్‌వర్డ్‌లు సరిపోలడం లేదు.'))
      register({
        name: form.name,
        phone: form.phone,
        password: form.password,
        villageId: form.villageId,
        wantsBuy: form.role !== 'SELL',
        wantsSell: form.role !== 'BUY',
      })
      nav(form.role === 'SELL' ? '/s' : '/b', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="app-shell">
      <ScreenHeader title={L('Create account', 'ఖాతా తెరవండి')} subtitle={L('One account. Buy or sell.', 'ఒకే ఖాతా. కొనండి లేదా అమ్మండి.')} back="/" />
      <form onSubmit={submit} className="flex-1 space-y-4 px-5 py-5">
        <Field label={L('Your name', 'మీ పేరు')}>
          <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder={L('Ramu Naidu', 'రాము నాయుడు')} />
        </Field>

        <Field label={L('Phone number', 'ఫోన్ నంబర్')} hint={L('We will call this number to verify you. No SMS.', 'ధృవీకరణ కోసం ఈ నంబర్‌కు కాల్ చేస్తాము. SMS లేదు.')}>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-400">+91</span>
            <input
              className="input pl-12"
              inputMode="numeric"
              maxLength={10}
              value={form.phone}
              onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
              placeholder="9xxxxxxxxx"
            />
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={L('Password', 'పాస్‌వర్డ్')} hint={L('Min 8 characters', 'కనీసం 8 అక్షరాలు')}>
            <input className="input" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} />
          </Field>
          <Field label={L('Confirm', 'నిర్ధారణ')}>
            <input className="input" type="password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} />
          </Field>
        </div>

        <Field label={L('Your village', 'మీ ఊరు')}>
          <select className="input" value={form.villageId} onChange={(e) => set('villageId', e.target.value)}>
            {VILLAGES.map((v) => (
              <option key={v.id} value={v.id}>
                {state.lang === 'te'
                  ? `${v.nameTe} · ${v.mandalTe} మండలం`
                  : `${v.nameEn} · ${v.mandal} mandal`}
              </option>
            ))}
          </select>
        </Field>

        <Field label={L('I want to', 'నేను ఏమి చేయాలి')}>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['BUY', L('Buy', 'కొనాలి')],
              ['SELL', L('Sell', 'అమ్మాలి')],
              ['BOTH', L('Both', 'రెండూ')],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip justify-center ${form.role === key ? 'chip-active' : ''}`}
                onClick={() => set('role', key)}
              >
                {label}
              </button>
            ))}
          </div>
        </Field>

        <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-4 text-[13px]">
          <label className="flex items-start gap-2.5">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-leaf-700" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} />
            <span className="text-stone-600">
              {L('I accept the terms and the privacy rules. Price and transport are agreed directly with the farmer.', 'నియమాలు, గోప్యతా విధానం అంగీకరిస్తున్నాను. ధర, రవాణా రైతుతో నేరుగా మాట్లాడుకుంటాను.')}
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-leaf-700" checked={form.human} onChange={(e) => set('human', e.target.checked)} />
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <ShieldCheck size={14} className="text-leaf-700" /> {L('I am not a robot', 'నేను రోబోట్ కాదు')}
            </span>
          </label>
        </div>

        {error && <Note tone="red">{error}</Note>}

        <Btn type="submit" disabled={!form.name || form.phone.length !== 10 || form.password.length < 8}>
          {L('Create my account', 'నా ఖాతా తెరవండి')}
        </Btn>

        <p className="pb-2 text-center text-xs text-stone-500">
          {L('Sellers need admin verification before publishing crops.', 'పంటలు పెట్టడానికి ముందు విక్రేతలకు అడ్మిన్ ధృవీకరణ కావాలి.')}
        </p>
      </form>
    </div>
  )
}
