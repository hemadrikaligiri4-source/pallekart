import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Star, X } from 'lucide-react'
import { useL } from '../lib/store'

export function cx(...parts: (string | false | undefined | null)[]) {
  return parts.filter(Boolean).join(' ')
}

type BtnProps = {
  children: ReactNode
  to?: string
  onClick?: () => void
  variant?: 'primary' | 'soft' | 'ghost' | 'danger'
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
  full?: boolean
}

export function Btn({
  children,
  to,
  onClick,
  variant = 'primary',
  className,
  disabled,
  type = 'button',
  full = true,
}: BtnProps) {
  const cls = cx(
    variant === 'primary' && 'btn-primary',
    variant === 'soft' && 'btn-soft',
    variant === 'ghost' && 'btn-ghost',
    variant === 'danger' && 'btn-danger',
    full && 'w-full',
    className,
  )
  if (to && !disabled) {
    return (
      <Link to={to} className={cls} onClick={onClick}>
        {children}
      </Link>
    )
  }
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function ScreenHeader({
  title,
  subtitle,
  back,
  right,
}: {
  title: string
  subtitle?: string
  back?: string
  right?: ReactNode
}) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-stone-200/70 bg-cream/95 px-4 py-3 backdrop-blur">
      {back && (
        <Link
          to={back}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 bg-white text-stone-700"
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[17px] font-bold leading-tight text-stone-900">{title}</h1>
        {subtitle && <p className="truncate text-xs text-stone-500">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}
        />
      ))}
    </span>
  )
}

const STATUS: Record<string, { en: string; te: string; cls: string }> = {
  REQUESTED: { en: 'Waiting', te: 'వేచి ఉంది', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  COUNTER_OFFERED: { en: 'New offer', te: 'కొత్త ఆఫర్', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  SELLER_ACCEPTED: { en: 'Ready to confirm', te: 'మీరు ఖరారు చేయాలి', cls: 'bg-leaf-100 text-leaf-800 border-leaf-200' },
  CONFIRMED: { en: 'Confirmed', te: 'ఖరారు', cls: 'bg-leaf-100 text-leaf-800 border-leaf-200' },
  PREPARING: { en: 'Preparing', te: 'సిద్ధం చేస్తున్నారు', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  ON_THE_WAY: { en: 'On the way', te: 'దారిలో ఉంది', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  ARRIVED: { en: 'Arrived', te: 'చేరుకున్నారు', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  HANDOVER_PENDING: { en: 'Handover', te: 'అప్పగింత', cls: 'bg-violet-50 text-violet-800 border-violet-200' },
  COMPLETED: { en: 'Completed', te: 'పూర్తయింది', cls: 'bg-stone-100 text-stone-700 border-stone-200' },
  CANCELLED: { en: 'Cancelled', te: 'రద్దు', cls: 'bg-stone-100 text-stone-500 border-stone-200' },
  EXPIRED: { en: 'Expired', te: 'గడువు ముగిసింది', cls: 'bg-stone-100 text-stone-500 border-stone-200' },
  REJECTED: { en: 'Not available', te: 'అందుబాటులో లేదు', cls: 'bg-red-50 text-red-700 border-red-200' },
  DISPUTED: { en: 'Problem reported', te: 'సమస్య నమోదైంది', cls: 'bg-red-50 text-red-700 border-red-200' },
  ACTIVE: { en: 'Live', te: 'లైవ్', cls: 'bg-leaf-100 text-leaf-800 border-leaf-200' },
  PAUSED: { en: 'Paused', te: 'ఆపబడింది', cls: 'bg-stone-100 text-stone-500 border-stone-200' },
  SOLD_OUT: { en: 'Sold out', te: 'అయిపోయింది', cls: 'bg-stone-100 text-stone-500 border-stone-200' },
  PENDING: { en: 'Pending', te: 'పెండింగ్', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  VERIFIED: { en: 'Verified', te: 'ధృవీకరించబడింది', cls: 'bg-leaf-100 text-leaf-800 border-leaf-200' },
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const L = useL()
  const info = STATUS[status] ?? {
    en: status.replace(/_/g, ' ').toLowerCase(),
    te: status,
    cls: 'bg-stone-100 text-stone-600 border-stone-200',
  }
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
        info.cls,
        className,
      )}
    >
      {L(info.en, info.te)}
    </span>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  )
}

export function Note({
  tone = 'leaf',
  children,
}: {
  tone?: 'leaf' | 'amber' | 'red' | 'sky'
  children: ReactNode
}) {
  const cls =
    tone === 'amber'
      ? 'border-amber-200 bg-amber-50 text-amber-900'
      : tone === 'red'
        ? 'border-red-200 bg-red-50 text-red-800'
        : tone === 'sky'
          ? 'border-sky-200 bg-sky-50 text-sky-900'
          : 'border-leaf-200 bg-leaf-50 text-leaf-900'
  return <div className={cx('rounded-xl border px-3.5 py-3 text-[13px] leading-relaxed', cls)}>{children}</div>
}

export function Empty({
  emoji = '🌾',
  title,
  text,
  action,
}: {
  emoji?: string
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 text-4xl">{emoji}</div>
      <p className="font-semibold text-stone-800">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-stone-500">{text}</p>}
      {action && <div className="mt-4 w-full">{action}</div>}
    </div>
  )
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function PriceRow({
  label,
  value,
  strong,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div className={cx('flex items-center justify-between py-1.5 text-sm', strong && 'text-base font-bold text-stone-900')}>
      <span className={strong ? '' : 'text-stone-600'}>{label}</span>
      <span className={strong ? '' : 'font-medium text-stone-800'}>{value}</span>
    </div>
  )
}
