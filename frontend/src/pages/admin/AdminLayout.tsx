import { motion } from 'motion/react'
import { Link, Outlet, useLocation } from 'react-router'

import { useMe } from '@/features/auth/api'
import { LogoutButton } from '@/features/auth/components/LogoutButton'

const tabs = [
  // "Zamówienia" stays active on order details too (/panel/zamowienia/:id).
  {
    to: '/panel',
    label: 'Zamówienia',
    matches: (path: string) => !path.startsWith('/panel/wiadomosci'),
  },
  {
    to: '/panel/wiadomosci',
    label: 'Wiadomości',
    matches: (path: string) => path.startsWith('/panel/wiadomosci'),
  },
] as const

export function AdminLayout() {
  const { data: user } = useMe()
  const { pathname } = useLocation()

  return (
    <div className="container-page">
      <header className="flex flex-wrap items-end justify-between gap-6 py-12">
        <div>
          <p className="text-muted">Panel sklepu · {user?.name}</p>
          <h1 className="font-display text-6xl tracking-tight sm:text-7xl">Panel</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <nav
            aria-label="Panel sklepu"
            className="flex gap-1 rounded-full bg-surface p-1 ring-1 ring-line"
          >
            {tabs.map((tab) => {
              const isActive = tab.matches(pathname)
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative rounded-full px-5 py-2 text-sm"
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-tab"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={isActive ? 'relative text-canvas' : 'relative'}>
                    {tab.label}
                  </span>
                </Link>
              )
            })}
          </nav>
          <LogoutButton />
        </div>
      </header>
      <Outlet />
    </div>
  )
}
