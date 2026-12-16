import { motion } from 'motion/react'
import { NavLink, Outlet } from 'react-router'

import { useMe } from '@/features/auth/api'

const tabs = [
  { to: '/panel', label: 'Zamówienia', end: true },
  { to: '/panel/wiadomosci', label: 'Wiadomości', end: false },
] as const

export function AdminLayout() {
  const { data: user } = useMe()

  return (
    <div className="container-page">
      <header className="flex flex-wrap items-end justify-between gap-6 py-12">
        <div>
          <p className="text-muted">Panel sklepu · {user?.name}</p>
          <h1 className="font-display text-6xl tracking-tight sm:text-7xl">Panel</h1>
        </div>
        <nav
          aria-label="Panel sklepu"
          className="flex gap-1 rounded-full bg-surface p-1 ring-1 ring-line"
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className="relative rounded-full px-5 py-2 text-sm"
            >
              {({ isActive }) => (
                <>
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
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </header>
      <Outlet />
    </div>
  )
}
