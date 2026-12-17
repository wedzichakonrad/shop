import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { formatPrice } from '@/lib/format'

import { useCartStore } from '../store'
import { useCart } from '../useCart'
import { CartLineItem } from './CartLineItem'
import { FreeShippingProgress } from './FreeShippingProgress'

export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen)
  const closeCart = useCartStore((state) => state.closeCart)
  const { items, subtotal, discount, count } = useCart()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    closeButtonRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart()
    }
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closeCart])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Koszyk"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-surface shadow-2xl sm:inset-y-3 sm:right-3 sm:rounded-3xl"
            initial={{ x: '105%' }}
            animate={{ x: 0 }}
            exit={{ x: '105%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="headline text-3xl">
                Koszyk{' '}
                <span className="align-super font-mono text-xs font-normal tracking-normal text-accent">
                  ({count})
                </span>
              </h2>
              <Button
                ref={closeButtonRef}
                variant="ghost"
                size="icon"
                aria-label="Zamknij koszyk"
                onClick={closeCart}
              >
                <Icon name="close" />
              </Button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <motion.div
                  initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', delay: 0.15 }}
                  className="grid size-20 place-items-center rounded-full bg-accent-soft text-accent"
                >
                  <Icon name="bag" className="size-8" />
                </motion.div>
                <p className="headline text-2xl">Twój koszyk jest pusty</p>
                <p className="text-sm text-muted">Znajdź coś, co rozjaśni Twój dom.</p>
                <Link
                  to="/sklep"
                  onClick={closeCart}
                  className="mt-2 rounded-full bg-ink px-6 py-3 text-sm text-canvas"
                >
                  Przeglądaj kolekcję
                </Link>
              </div>
            ) : (
              <>
                <div className="px-6 pt-5">
                  <FreeShippingProgress subtotal={subtotal - discount} />
                </div>
                <ul className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <CartLineItem
                        key={`${item.productId}:${item.colorId}`}
                        item={item}
                        onNavigate={closeCart}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
                <footer className="space-y-4 border-t border-line px-6 py-5">
                  <div className="flex justify-between text-lg">
                    <span>Suma</span>
                    <span className="font-mono">{formatPrice(subtotal)}</span>
                  </div>
                  <Link
                    to="/koszyk"
                    onClick={closeCart}
                    className="group flex h-14 items-center justify-center gap-2 rounded-full bg-accent font-medium text-white transition-colors hover:bg-accent/90"
                  >
                    Przejdź do koszyka
                    <Icon
                      name="arrow"
                      className="size-5 transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
