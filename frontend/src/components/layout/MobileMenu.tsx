import { CATEGORIES, CATEGORY_LABELS } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link, NavLink } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { homeFor, useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { cn } from '@/lib/cn'

import { Logo } from './Logo'
import { CONTACT, NAV_LINKS } from './navLinks'

const ease = [0.16, 1, 0.3, 1] as const

/** Full-screen dark menu for small screens. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const openCart = useCartStore((state) => state.openCart)
  const { count } = useCart()
  const { data: user } = useMe()

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement as HTMLElement | null
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.documentElement.style.overflow = overflow
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.5, ease }}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink px-4 pt-6 pb-6 text-canvas md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={onClose}
              className="text-[2rem]"
              aria-label="Lumora, strona główna"
            >
              <Logo />
            </Link>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Zamknij menu"
              className="grid size-11 cursor-pointer place-items-center rounded-full bg-canvas text-ink"
            >
              <Icon name="close" className="size-5" />
            </button>
          </div>

          <nav aria-label="Menu główne" className="mt-6">
            <ul className="border-t border-white/15">
              {NAV_LINKS.map((link, index) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + index * 0.06, duration: 0.5, ease }}
                  className="border-b border-white/15"
                >
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'flex items-end justify-between py-4 headline text-[3.25rem]',
                        isActive && 'text-[#f0a582]',
                      )
                    }
                  >
                    {link.label}
                    <span className="mb-1.5 label-mono text-canvas/50">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </nav>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-8"
          >
            <p className="label-mono text-canvas/50">Kategorie</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/sklep?kategoria=${category}`}
                    onClick={onClose}
                    className="inline-flex h-11 items-center rounded-full px-5 ring-1 ring-white/20 transition-colors hover:bg-white/10"
                  >
                    {CATEGORY_LABELS[category]}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <div className="mt-auto pt-10">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to={user ? homeFor(user) : '/logowanie'}
                onClick={onClose}
                className="flex h-14 items-center justify-center rounded-full bg-canvas font-semibold text-ink"
              >
                {user ? (user.role === 'admin' ? 'Panel' : 'Konto') : 'Zaloguj'}
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  openCart()
                }}
                className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent font-semibold text-white"
              >
                Koszyk <span className="font-mono text-sm">({count})</span>
              </button>
            </div>
            <p className="mt-5 text-center label-mono text-canvas/50">
              {CONTACT.email} · {CONTACT.phone}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
