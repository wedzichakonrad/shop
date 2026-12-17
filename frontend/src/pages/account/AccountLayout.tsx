import { motion } from 'motion/react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { useLogout, useMe } from '@/features/auth/api'
import { useMyOrders } from '@/features/orders/api'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'

const tabs = [
  { to: '/konto', label: 'Zamówienia', end: true },
  { to: '/konto/dane', label: 'Dane osobowe', end: false },
  { to: '/konto/adresy', label: 'Adresy dostaw', end: false },
  { to: '/konto/ulubione', label: 'Ulubione', end: false },
] as const

export function AccountLayout() {
  const { data: user } = useMe()
  const { data: orders } = useMyOrders()
  const logout = useLogout()
  const navigate = useNavigate()

  if (!user) return null

  return (
    <div className="container-page">
      <header className="pt-10 pb-10">
        <p className="label-mono text-muted">
          Twoje konto · Z nami od {formatDate(user.createdAt)}
        </p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 headline text-[clamp(3.5rem,8vw,7rem)] tracking-[-0.06em]"
        >
          Cześć, <span className="pr-3 font-medium text-accent italic">{user.name}.</span>
        </motion.h1>
      </header>

      <div className="grid gap-8 lg:grid-cols-[13rem_1fr] xl:grid-cols-[13rem_1fr_17rem]">
        <nav aria-label="Konto" className="h-fit lg:sticky lg:top-28">
          <ul className="flex [scrollbar-width:none] gap-1 overflow-x-auto lg:flex-col">
            {tabs.map((tab) => (
              <li key={tab.to} className="shrink-0">
                <NavLink
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center justify-between gap-4 rounded-2xl px-4 py-3 text-sm font-medium transition-colors',
                      isActive ? 'text-canvas' : 'hover:bg-ink/5',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="account-tab"
                          className="absolute inset-0 rounded-2xl bg-ink"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{tab.label}</span>
                      {tab.to === '/konto' && orders && orders.length > 0 && (
                        <span className="relative font-mono text-xs">{orders.length}</span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
            <li className="shrink-0 lg:mt-3 lg:border-t lg:border-line lg:pt-3">
              <button
                type="button"
                disabled={logout.isPending}
                onClick={() => {
                  logout.mutate(undefined, { onSuccess: () => void navigate('/') })
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-2xl px-4 py-3 text-sm text-muted transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <Icon name="logout" className="size-4" />
                Wyloguj się
              </button>
            </li>
          </ul>
        </nav>

        <div className="min-w-0">
          <Outlet />
        </div>

        <aside className="h-fit rounded-[1.75rem] bg-ink p-6 text-canvas max-xl:hidden xl:sticky xl:top-28">
          <div className="grid size-14 place-items-center rounded-full bg-accent text-xl font-semibold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <dl className="mt-6 space-y-4">
            <div>
              <dt className="label-mono text-[10px] text-canvas/50">Imię</dt>
              <dd className="mt-1">{user.name}</dd>
            </div>
            <div>
              <dt className="label-mono text-[10px] text-canvas/50">E-mail</dt>
              <dd className="mt-1 [overflow-wrap:anywhere]">{user.email}</dd>
            </div>
            <div>
              <dt className="label-mono text-[10px] text-canvas/50">Z nami od</dt>
              <dd className="mt-1">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
          <Link
            to="/konto/dane"
            className="mt-6 flex h-11 items-center justify-center rounded-full text-sm ring-1 ring-canvas/30 transition-colors hover:bg-canvas hover:text-ink"
          >
            Edytuj dane
          </Link>
        </aside>
      </div>
    </div>
  )
}
