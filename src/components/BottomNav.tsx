import { CalendarDays, Settings } from 'lucide-react'
import { NavLink } from 'react-router'
import { DumbbellIcon, ProgressIcon } from './icons'

const TABS = [
  { to: '/latihan', label: 'Latihan', Icon: DumbbellIcon },
  { to: '/pelan', label: 'Pelan', Icon: CalendarDays },
  { to: '/progress', label: 'Progress', Icon: ProgressIcon },
  { to: '/tetapan', label: 'Tetapan', Icon: Settings },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t border-line bg-nav"
    >
      <ul className="mx-auto flex h-nav max-w-lg">
        {TABS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex h-full flex-col items-center justify-center gap-1 text-xs transition-colors active:bg-track/60 focus-visible:-outline-offset-2 ${
                  isActive ? 'font-medium text-accent' : 'text-muted'
                }`
              }
            >
              <Icon size={22} strokeWidth={1.75} aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
