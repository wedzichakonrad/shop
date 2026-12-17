import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { homeFor, useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { SearchDialog } from '@/features/products/components/SearchDialog'
import { cn } from '@/lib/cn'

import { useHeaderStore } from './headerStore'
import { Logo } from './Logo'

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
  const [searchOpen, setSearchOpen] = useState(false)
  const openCart = useCartStore((state) => state.openCart)
  const { count } = useCart()
  const { data: user } = useMe()

  useMotionValueEvent(scrollY, 'change', (current) => {
    const previous = scrollY.getPrevious() ?? 0
    setHidden(current > previous && current > 160)
    setScrolled(current > 12)
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
      // ⌘K / Ctrl+K opens search from anywhere.
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const closeMenu = () => {
    setMenuOpen(false)
  }

  return (
    <>
      <motion.header
        animate={{ y: hidden && !menuOpen ? '-110%' : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-40"
      >
        <motion.div
          initial={false}
          animate={{ height: scrolled ? 0 : 'auto', opacity: scrolled ? 0 : 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden bg-ink text-canvas"
        >
          <p className="flex h-9 items-center justify-center gap-4 label-mono">
            Kolekcja Zima 2026 — już w sklepie
            <Link to="/sklep" className="text-[#f0a582] hover:text-white">
              Zobacz →
            </Link>
          </p>
        </motion.div>

        <div className="px-3 pt-3">
          <div
            className={cn(
              'container-page grid h-16 grid-cols-[1fr_auto_1fr] items-center rounded-full transition-all duration-500 max-md:grid-cols-[1fr_auto]',
              (scrolled || menuOpen) &&
                'bg-canvas/80 shadow-sm ring-1 ring-line/70 backdrop-blur-xl',
            )}
          >
            <Link
              to="/"
              onClick={closeMenu}
              className="text-[1.75rem]"
              aria-label="Lumora, strona główna"
            >
              <Logo />
            </Link>

            <nav
              aria-label="Główna nawigacja"
              className="flex gap-1 rounded-full bg-surface p-1 ring-1 ring-line max-md:hidden"
            >
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className="relative rounded-full px-5 py-2.5 text-sm font-medium"
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-ink"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className={cn('relative', isActive && 'text-canvas')}>
                        {link.label}
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true)
                }}
                aria-label="Szukaj produktów"
                aria-keyshortcuts="Meta+K Control+K"
                className="grid size-11 cursor-pointer place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-surface"
              >
                <Icon name="search" className="size-[18px]" />
              </button>
              <Link
                to={user ? homeFor(user) : '/logowanie'}
                onClick={closeMenu}
                aria-label={user ? `Twoje konto: ${user.name}` : 'Zaloguj się'}
                className="flex h-11 items-center gap-2 rounded-full px-2 text-sm font-medium transition-colors hover:bg-ink/5 sm:pr-3"
              >
                {user ? (
                  <span className="grid size-7 place-items-center rounded-full bg-accent text-xs font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <Icon name="user" className="size-5" />
                )}
                <span className="max-sm:hidden">
                  {user ? (user.role === 'admin' ? 'Panel' : 'Konto') : 'Zaloguj'}
                </span>
              </Link>
              <button
                type="button"
                onClick={openCart}
                aria-label={`Otwórz koszyk, produktów: ${count}`}
                className="flex h-11 cursor-pointer items-center gap-2.5 rounded-full bg-ink pr-1.5 pl-4 text-sm font-medium text-canvas transition-transform hover:scale-[1.03]"
              >
                <Icon name="bag" className="size-4" />
                <span className="max-sm:hidden">Koszyk</span>
                <span className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-accent font-mono text-xs text-white">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={count}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                    >
                      {count}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? 'Zamknij menu' : 'Otwórz menu'}
                onClick={() => {
                  setMenuOpen((open) => !open)
                }}
                className="grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink/5 md:hidden"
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
            </div>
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
                className="mt-2 origin-top rounded-3xl bg-surface/95 p-3 shadow-xl ring-1 ring-line backdrop-blur-xl md:hidden"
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
                        end={link.to === '/'}
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center justify-between rounded-2xl px-4 py-3 headline text-2xl',
                            isActive ? 'bg-ink text-canvas' : 'hover:bg-ink/5',
                          )
                        }
                      >
                        {link.label}
                        <Icon name="arrow" className="size-5 opacity-60" />
                      </NavLink>
                    </motion.li>
                  ))}
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      <SearchDialog
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false)
        }}
      />
    </>
  )
}
