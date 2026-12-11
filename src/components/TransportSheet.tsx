import { Phone, ShieldCheck } from 'lucide-react'
import { TRANSPORT_DIRECTORY } from '../lib/data'
import { useL } from '../lib/store'
import { Sheet } from './ui'

export function TransportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const L = useL()
  return (
    <Sheet open={open} onClose={onClose} title={L('Local transport directory', 'స్థానిక రవాణా జాబితా')}>
      <p className="mb-3 text-xs leading-relaxed text-stone-500">
        {L(
          'Numbers collected by the admin. The app does not book or pay for these vehicles. Agree the rate on the phone.',
          'అడ్మిన్ సేకరించిన నంబర్లు. యాప్ ఈ వాహనాలు బుక్ చేయదు, డబ్బు చెల్లించదు. ఫోన్‌లో ధర మాట్లాడుకోండి.',
        )}
      </p>
      <div className="space-y-2">
        {TRANSPORT_DIRECTORY.map((t) => (
          <a
            key={t.phone}
            href={`tel:+91${t.phone}`}
            className="flex items-center gap-3 rounded-xl border border-stone-200 p-3"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-leaf-50 text-leaf-800">
              <Phone size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.name}</p>
              <p className="text-[11px] text-stone-500">
                {t.vehicle} · {t.capacity} · {t.mandal}
              </p>
            </div>
            <span className="text-xs font-semibold text-leaf-800">{L('Call', 'కాల్')}</span>
          </a>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-stone-400">
        <ShieldCheck size={12} /> {L('Not arranged by the app', 'యాప్ ఏర్పాటు చేసేది కాదు')}
      </div>
    </Sheet>
  )
}
