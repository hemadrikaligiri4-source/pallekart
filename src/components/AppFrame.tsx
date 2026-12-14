import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Bell, Home, Package, PlusCircle, ShieldCheck, ShoppingBasket, Store, UserRound } from 'lucide-react'
import { useApp, useL } from '../lib/store'
import { cx } from './ui'

export function AppFrame({ children }: { children: ReactNode }) {
  const { user, state } = useApp()
  const L = useL()
  const { pathname } = useLocation()
  const role = user?.activeRole ?? 'BUYER'
  const unread = state.notifications.filter((n) => n.userId === user?.id && !n.read).length

  const items =
    role === 'SELLER'
      ? [
          { to: '/s', label: L('Sell', 'అమ్మకం'), icon: Store },
          { to: '/s/add', label: L('Add crop', 'పంట చేర్చు'), icon: PlusCircle },
          { to: '/alerts', label: L('Alerts', 'అలర్ట్స్'), icon: Bell },
          { to: '/s/orders', label: L('Orders', 'ఆర్డర్లు'), icon: Package },
          { to: '/profile', label: L('Profile', 'ప్రొఫైల్'), icon: UserRound },
        ]
      : role === 'ADMIN'
        ? [
            { to: '/admin', label: L('Admin', 'అడ్మిన్'), icon: ShieldCheck },
            { to: '/alerts', label: L('Alerts', 'అలర్ట్స్'), icon: Bell },
            { to: '/profile', label: L('Profile', 'ప్రొఫైల్'), icon: UserRound },
          ]
        : [
            { to: '/b', label: L('Home', 'హోమ్'), icon: Home },
            { to: '/b/orders', label: L('Orders', 'ఆర్డర్లు'), icon: ShoppingBasket },
            { to: '/alerts', label: L('Alerts', 'అలర్ట్స్'), icon: Bell },
            { to: '/profile', label: L('Profile', 'ప్రొఫైల్'), icon: UserRound },
          ]

  return (
    <div className="app-shell">
      <main className="flex flex-1 flex-col pb-2">{children}</main>
      <nav className="sticky bottom-0 z-30 border-t border-stone-200 bg-white/95 pb-[max(env(safe-area-inset-bottom),4px)] backdrop-blur">
        <div className="flex items-stretch justify-around px-1 pt-1">
          {items.map(({ to, label, icon: Icon }) => {
            const active =
              pathname === to || (to !== '/b' && to !== '/s' && to !== '/admin' && pathname.startsWith(to + '/'))
            return (
              <NavLink
                key={to}
                to={to}
                className={cx(
                  'flex min-w-[60px] flex-col items-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition',
                  active ? 'text-leaf-800' : 'text-stone-400 hover:text-stone-600',
                )}
              >
                <span className="relative">
                  <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                  {to === '/alerts' && unread > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 min-w-[15px] rounded-full bg-red-500 px-1 text-center text-[9px] font-bold leading-[15px] text-white">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </span>
                <span>{label}</span>
                <span className={cx('h-0.5 w-5 rounded-full', active ? 'bg-leaf-700' : 'bg-transparent')} />
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
