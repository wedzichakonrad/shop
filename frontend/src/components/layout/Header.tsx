import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { homeFor, useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { cn } from '@/lib/cn'

import { useHeaderStore } from './headerStore'

const links = [
  { to: '/', label: 'Start' },
  { to: '/sklep', label: 'Sklep' },
  { to: '/kontakt', label: 'Kontakt' },
] as const

export function Header() {
  const { scrollY } = useScroll()
  const hidden = useHeaderStore((state) => state.hidden)
  const setHidden = useHeaderStore((state) => state.setHidden)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const openCart = useCartStore((state) => state.openCart)
  const { count } = useCart()
  const { data: user } = useMe()

  useMotionValueEvent(scrollY, 'change', (current) => {
    const previous = scrollY.getPrevious() ?? 0
    setHidden(current > previous && current > 160)
    setScrolled(current > 12)
  })

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const closeMenu = () => {
    setMenuOpen(false)
  }

  return (
    <motion.header
      animate={{ y: hidden && !menuOpen ? '-110%' : 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-3 pt-3"
    >
      <div
        className={cn(
          'container-page flex h-16 items-center justify-between rounded-full transition-all duration-500',
          (scrolled || menuOpen) && 'bg-surface/75 shadow-sm ring-1 ring-line/70 backdrop-blur-xl',
        )}
      >
        <Link to="/" onClick={closeMenu} className="font-display text-2xl tracking-tight">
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
            onClick={closeMenu}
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
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Zamknij menu' : 'Otwórz menu'}
            onClick={() => {
              setMenuOpen((open) => !open)
            }}
            className="ml-1 grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink/5 sm:hidden"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'menu'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Icon name={menuOpen ? 'close' : 'menu'} />
              </motion.span>
            </AnimatePresence>
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 origin-top rounded-3xl bg-surface/95 p-3 shadow-xl ring-1 ring-line backdrop-blur-xl sm:hidden"
          >
            <ul>
              {links.map((link, index) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.05 }}
                >
                  <NavLink
                    to={link.to}
                    end
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-2xl px-4 py-3 font-display text-2xl',
                        isActive ? 'bg-ink/5' : 'hover:bg-ink/5',
                      )
                    }
                  >
                    {link.label}
                    <Icon name="arrow" className="size-5 text-muted" />
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
