import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { homeFor, useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { SearchDialog } from '@/features/products/components/SearchDialog'
import { cn } from '@/lib/cn'

import { useHeaderStore } from './headerStore'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { NAV_LINKS } from './navLinks'

const roundButton =
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-surface'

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
  // Stable, so the menu's open/close effect (focus, scroll lock) runs only when `open` changes.
  const closeMenu = useCallback(() => {
    setMenuOpen(false)
  }, [])

  useMotionValueEvent(scrollY, 'change', (current) => {
    const previous = scrollY.getPrevious() ?? 0
    setHidden(current > previous && current > 160)
    setScrolled(current > 12)
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // ⌘K / Ctrl+K opens search from anywhere.
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setMenuOpen(false)
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const countBadge = (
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
  )

  return (
    <>
      <motion.header
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-40"
      >
        <motion.div
          initial={false}
          animate={{ height: scrolled ? 0 : 'auto', opacity: scrolled ? 0 : 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden bg-ink text-canvas"
        >
          <Link to="/sklep" className="group flex h-9 items-center justify-center gap-3 label-mono">
            <span>
              <span className="max-sm:hidden">Kolekcja </span>Zima 2026 — już w sklepie
            </span>
            <span className="text-[#f0a582] transition-colors group-hover:text-white">
              <span className="max-sm:hidden">Zobacz </span>→
            </span>
          </Link>
        </motion.div>

        <div className="px-3 pt-3">
          <div
            className={cn(
              'relative container-page flex h-16 items-center gap-2 rounded-full transition-all duration-500',
              scrolled && 'bg-canvas/80 shadow-sm ring-1 ring-line/70 backdrop-blur-xl',
            )}
          >
            {/*
              One set of controls for every breakpoint, rearranged with order/absolute positioning:
              mobile is [menu][search] logo [account][cart], desktop is logo · nav · [search][account][cart].
            */}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Otwórz menu"
              onClick={() => {
                setMenuOpen(true)
              }}
              className={cn(roundButton, 'md:hidden')}
            >
              <Icon name="menu" className="size-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(true)
              }}
              aria-label="Szukaj produktów"
              aria-keyshortcuts="Meta+K Control+K"
              className={cn(roundButton, 'md:ml-auto')}
            >
              <Icon name="search" className="size-[18px]" />
            </button>

            <Link
              to="/"
              className="text-[1.75rem] max-md:absolute max-md:left-1/2 max-md:-translate-x-1/2 md:order-first"
              aria-label="Lumora, strona główna"
            >
              <Logo />
            </Link>

            <nav
              aria-label="Główna nawigacja"
              className="absolute left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-surface p-1 ring-1 ring-line max-md:hidden"
            >
              {NAV_LINKS.map((link) => (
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

            <Link
              to={user ? homeFor(user) : '/logowanie'}
              aria-label={user ? `Twoje konto: ${user.name}` : 'Zaloguj się'}
              className="flex size-11 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium ring-1 ring-line transition-colors hover:bg-ink/5 max-md:ml-auto md:w-auto md:px-2 md:pr-3 md:ring-0"
            >
              {user ? (
                <span className="grid size-7 place-items-center rounded-full bg-accent text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <Icon name="user" className="size-5" />
              )}
              <span className="max-md:hidden">
                {user ? (user.role === 'admin' ? 'Panel' : 'Konto') : 'Zaloguj'}
              </span>
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Otwórz koszyk, produktów: ${count}`}
              className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-ink text-sm font-medium text-canvas transition-transform hover:scale-[1.03] md:w-auto md:pr-1.5 md:pl-4"
            >
              <Icon name="bag" className="size-[18px] md:size-4" />
              <span className="max-md:hidden">Koszyk</span>
              <span className="grid size-6 place-items-center overflow-hidden rounded-full bg-accent font-mono text-[0.6875rem] text-white ring-2 ring-canvas max-md:absolute max-md:-top-1.5 max-md:-right-1.5 md:size-8 md:text-xs md:ring-0">
                {countBadge}
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <MobileMenu open={menuOpen} onClose={closeMenu} />

      <SearchDialog
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false)
        }}
      />
    </>
  )
}
