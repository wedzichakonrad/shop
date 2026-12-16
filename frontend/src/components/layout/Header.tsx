import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { homeFor, useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { cn } from '@/lib/cn'

const links = [
  { to: '/', label: 'Start' },
  { to: '/sklep', label: 'Sklep' },
  { to: '/kontakt', label: 'Kontakt' },
] as const

export function Header() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const openCart = useCartStore((state) => state.openCart)
  const { count } = useCart()
  const { data: user } = useMe()

  useMotionValueEvent(scrollY, 'change', (current) => {
    const previous = scrollY.getPrevious() ?? 0
    setHidden(current > previous && current > 160)
    setScrolled(current > 12)
  })

  return (
    <motion.header
      animate={{ y: hidden ? '-110%' : 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-3 pt-3"
    >
      <div
        className={cn(
          'container-page flex h-16 items-center justify-between rounded-full transition-all duration-500',
          scrolled && 'bg-surface/75 shadow-sm ring-1 ring-line/70 backdrop-blur-xl',
        )}
      >
        <Link to="/" className="font-display text-2xl tracking-tight">
          lumora<span className="text-accent">.</span>
        </Link>

        <nav aria-label="Główna nawigacja" className="flex items-center gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className="relative rounded-full px-4 py-2 text-sm max-sm:hidden"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-ink/5"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
          <Link
            to={user ? homeFor(user) : '/logowanie'}
            aria-label={user ? `Twoje konto: ${user.name}` : 'Zaloguj się'}
            className="ml-2 flex h-11 items-center gap-2 rounded-full px-2 text-sm transition-colors hover:bg-ink/5 sm:pr-4"
          >
            <span className="grid size-8 place-items-center rounded-full bg-accent-soft font-medium text-accent">
              {user ? user.name.charAt(0).toUpperCase() : <Icon name="user" className="size-4" />}
            </span>
            <span className="max-sm:hidden">
              {user ? (user.role === 'admin' ? 'Panel' : 'Konto') : 'Zaloguj'}
            </span>
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Otwórz koszyk, produktów: ${count}`}
            className="relative ml-1 grid size-11 cursor-pointer place-items-center rounded-full bg-ink text-canvas transition-transform hover:scale-105"
          >
            <Icon name="bag" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 600, damping: 18 }}
                  className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-accent text-[10px] font-semibold text-white tabular-nums"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </nav>
      </div>
    </motion.header>
  )
}
