import { motion } from 'motion/react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { useLogout, useMe } from '@/features/auth/api'
import { useMyOrders } from '@/features/orders/api'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { useMediaQuery } from '@/lib/useMediaQuery'

const tabs = [
  { to: '/konto', label: 'Zamówienia', short: 'Zamówienia', end: true },
  { to: '/konto/dane', label: 'Dane osobowe', short: 'Dane', end: false },
  { to: '/konto/adresy', label: 'Adresy dostaw', short: 'Adresy', end: false },
  { to: '/konto/ulubione', label: 'Ulubione', short: 'Ulubione', end: false },
] as const

export function AccountLayout() {
  const { data: user } = useMe()
  const { data: orders } = useMyOrders()
  const logout = useLogout()
  const navigate = useNavigate()
  // Below `lg` the tabs become a chip row and "log out" moves to the bottom of the page.
  const isCompact = useMediaQuery('(max-width: 1023.98px)')

  if (!user) return null

  const logoutButton = (
    <button
      type="button"
      disabled={logout.isPending}
      onClick={() => {
        logout.mutate(undefined, { onSuccess: () => void navigate('/') })
      }}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2 text-muted transition-colors hover:text-ink',
        isCompact
          ? 'h-14 justify-center rounded-full ring-1 ring-line hover:bg-surface'
          : 'rounded-2xl px-4 py-3 text-sm hover:bg-ink/5',
      )}
    >
      {!isCompact && <Icon name="logout" className="size-4" />}
      Wyloguj się
    </button>
  )

  return (
    <div className="container-page">
      <header className="pt-4 pb-6 sm:pt-10 sm:pb-10">
        <p className="label-mono text-muted">
          Twoje konto
          <span className="max-sm:hidden"> · Z nami od {formatDate(user.createdAt)}</span>
        </p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2 headline text-[clamp(3.25rem,8vw,7rem)] tracking-[-0.06em] sm:mt-4"
        >
          Cześć, <br className="sm:hidden" />
          <span className="pr-3 font-medium text-accent italic">{user.name}.</span>
        </motion.h1>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-8 lg:grid-cols-[13rem_1fr] xl:grid-cols-[13rem_1fr_17rem]">
        <nav aria-label="Konto" className="h-fit lg:sticky lg:top-28">
          <ul className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:flex-col lg:gap-1">
            {tabs.map((tab) => (
              <li key={tab.to} className="shrink-0">
                <NavLink
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center justify-between gap-2 rounded-full px-5 py-3 font-medium transition-colors lg:gap-4 lg:rounded-2xl lg:px-4 lg:text-sm',
                      isActive
                        ? 'text-canvas'
                        : 'bg-surface ring-1 ring-line hover:bg-ink/5 lg:bg-transparent lg:ring-0',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="account-tab"
                          className="absolute inset-0 rounded-full bg-ink lg:rounded-2xl"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{isCompact ? tab.short : tab.label}</span>
                      {tab.to === '/konto' && orders && orders.length > 0 && (
                        <span className="relative font-mono text-xs">{orders.length}</span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
            {!isCompact && <li className="mt-3 border-t border-line pt-3">{logoutButton}</li>}
          </ul>
        </nav>

        <div className="min-w-0">
          <Outlet />
        </div>

        <aside
          aria-label="Profil"
          className="h-fit rounded-[1.75rem] bg-ink p-6 text-canvas lg:max-xl:hidden xl:sticky xl:top-28"
        >
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-xl font-semibold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{user.name}</p>
              <p className="label-mono text-[10px] text-canvas/50">
                Z nami od {formatDate(user.createdAt)}
              </p>
            </div>
          </div>
          <dl className="mt-6">
            <dt className="label-mono text-[10px] text-canvas/50">E-mail</dt>
            <dd className="mt-1 [overflow-wrap:anywhere]">{user.email}</dd>
          </dl>
          <Link
            to="/konto/dane"
            className="mt-6 flex h-12 items-center justify-center rounded-full ring-1 ring-canvas/30 transition-colors hover:bg-canvas hover:text-ink lg:h-11 lg:text-sm"
          >
            Edytuj dane
          </Link>
        </aside>

        {isCompact && logoutButton}
      </div>
    </div>
  )
}
