import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, CheckCheck, MessageSquare } from 'lucide-react'
import { useApp, useL } from '../lib/store'
import { AppFrame } from '../components/AppFrame'
import { Btn, Empty, Note, ScreenHeader, cx } from '../components/ui'
import { enablePush, permissionState, pushConfigured, type PushState } from '../lib/push'
import { dateTime } from '../lib/format'

export default function Alerts() {
  const { state, user, markNotificationsRead, savePushToken } = useApp()
  const L = useL()
  const list = state.notifications.filter((n) => n.userId === user?.id)
  const unread = list.filter((n) => !n.read).length
  const [permission, setPermission] = useState<PushState>(permissionState())
  const [msg, setMsg] = useState('')
  const [on, setOn] = useState(permissionState() === 'GRANTED')
  const [busy, setBusy] = useState(false)

  async function turnOn() {
    setBusy(true)
    const res = await enablePush()
    setPermission(res.permission)
    setOn(res.ok)
    setMsg(res.message)
    if (res.token) savePushToken(res.token)
    setBusy(false)
  }

  return (
    <AppFrame>
      <ScreenHeader
        title={L('Alerts', 'అలర్ట్స్')}
        subtitle={L('Order messages for you', 'మీ ఆర్డర్ సందేశాలు')}
        right={
          unread > 0 ? (
            <button onClick={markNotificationsRead} className="chip text-xs">
              <CheckCheck size={13} /> {L('Read all', 'అన్నీ చదివాను')}
            </button>
          ) : undefined
        }
      />

      <div className="flex-1 space-y-3 px-4 py-4">
        <div className={cx('card p-4', on && 'border-leaf-200 bg-leaf-50/60')}>
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <BellRing size={16} className={on ? 'text-leaf-700' : 'text-stone-400'} />
            {on ? L('Phone alerts are on', 'ఫోన్ అలర్ట్స్ ఆన్‌లో ఉన్నాయి') : L('Turn on phone alerts', 'ఫోన్ అలర్ట్స్ ఆన్ చేయండి')}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">
            {L(
              'Get a message when a buyer sends a request, when a seller replies, and when an order needs the code.',
              'కొనుగోలుదారు రిక్వెస్ట్ పంపినప్పుడు, విక్రేత సమాధానం ఇచ్చినప్పుడు, కోడ్ కావాల్సినప్పుడు సందేశం వస్తుంది.',
            )}
          </p>
          {!on && (
            <Btn className="mt-3" variant="soft" onClick={turnOn} disabled={busy || permission === 'UNSUPPORTED'}>
              <BellRing size={15} /> {busy ? L('Please wait…', 'వేచి ఉండండి…') : L('Allow alerts', 'అలర్ట్స్ అనుమతించండి')}
            </Btn>
          )}
          {msg && <p className="mt-2 text-[11px] leading-relaxed text-stone-500">{msg}</p>}
          <p className="mt-2 text-[11px] leading-relaxed text-stone-400">
            {pushConfigured
              ? L('Server push is set up for this app.', 'ఈ యాప్‌కు సర్వర్ పుష్ సిద్ధంగా ఉంది.')
              : L(
                  'Messages arrive inside the app now. To reach a closed phone, add the Firebase keys (see NOTIFICATIONS.md).',
                  'ఇప్పుడు యాప్ లోపల సందేశాలు వస్తాయి. ఫోన్ మూసి ఉన్నప్పుడు కూడా రావాలంటే Firebase కీలు కలపాలి (NOTIFICATIONS.md చూడండి).',
                )}
          </p>
        </div>

        {unread > 0 && (
          <Note tone="amber">
            {L(`${unread} new alert${unread > 1 ? 's' : ''}.`, `${unread} కొత్త అలర్ట్${unread > 1 ? 'లు' : ''}.`)}
          </Note>
        )}

        <div className="space-y-2">
          {list.map((n) => (
            <Link key={n.id} to={n.link} className={cx('card block p-3.5', !n.read && 'border-leaf-300 bg-leaf-50/40')}>
              <div className="flex items-start gap-2.5">
                <span className={cx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full', n.read ? 'bg-stone-100 text-stone-400' : 'bg-leaf-100 text-leaf-800')}>
                  <MessageSquare size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-snug">{L(n.titleEn, n.titleTe)}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-600">{L(n.bodyEn, n.bodyTe)}</p>
                  <p className="mt-1 text-[10px] text-stone-400">{dateTime(n.at, state.lang)}</p>
                </div>
                {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-leaf-700" />}
              </div>
            </Link>
          ))}
        </div>

        {list.length === 0 && (
          <Empty
            emoji="🔔"
            title={L('No alerts yet', 'ఇంకా అలర్ట్స్ లేవు')}
            text={L('New requests and order updates appear here.', 'కొత్త రిక్వెస్ట్‌లు, ఆర్డర్ అప్‌డేట్‌లు ఇక్కడ కనిపిస్తాయి.')}
          />
        )}
      </div>
    </AppFrame>
  )
}
