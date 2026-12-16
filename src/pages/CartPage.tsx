import { AnimatePresence, motion } from 'motion/react'
import { type SubmitEvent, useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { CartLineItem } from '@/features/cart/components/CartLineItem'
import { FreeShippingProgress } from '@/features/cart/components/FreeShippingProgress'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { formatPrice } from '@/lib/format'

function OrderPlaced() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex max-w-lg flex-col items-center py-24 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
        className="grid size-24 place-items-center rounded-full bg-accent text-white"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-12"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <motion.path
            d="m5 12.5 4.5 4.5L19 7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          />
        </svg>
      </motion.div>
      <h1 className="mt-8 font-display text-5xl tracking-tight">Dziękujemy!</h1>
      <p className="mt-4 text-muted">
        Zamówienie zostało przyjęte. To sklep demonstracyjny, więc nic nie zostanie wysłane. Ale
        miło, że wpadasz.
      </p>
      <Link to="/sklep" className="mt-8 rounded-full bg-ink px-6 py-3 text-canvas">
        Wróć do sklepu
      </Link>
    </motion.div>
  )
}

export function CartPage() {
  const { items, subtotal, shipping, total } = useCart()
  const clear = useCartStore((state) => state.clear)
  const [isPlaced, setIsPlaced] = useState(false)

  if (isPlaced) return <OrderPlaced />

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    clear()
    setIsPlaced(true)
  }

  return (
    <div className="container-page">
      <h1 className="py-12 font-display text-6xl tracking-tight sm:text-7xl">Twój koszyk</h1>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line py-24 text-center">
          <p className="font-display text-2xl">Koszyk jest pusty</p>
          <Link
            to="/sklep"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-canvas"
          >
            Przeglądaj kolekcję <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-12 lg:grid-cols-[1fr_400px]">
          <ul className="space-y-6">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <CartLineItem key={item.productId} item={item} />
              ))}
            </AnimatePresence>
          </ul>

          <form
            onSubmit={handleSubmit}
            aria-label="Podsumowanie zamówienia"
            className="h-fit space-y-5 rounded-3xl bg-surface p-8 ring-1 ring-line lg:sticky lg:top-28"
          >
            <FreeShippingProgress subtotal={subtotal} />
            <dl className="space-y-3 border-t border-line pt-5">
              <div className="flex justify-between">
                <dt className="text-muted">Produkty</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Dostawa</dt>
                <dd className="tabular-nums">
                  {shipping === 0 ? 'Gratis' : formatPrice(shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-xl">
                <dt>Razem</dt>
                <dd className="font-medium tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>
            <Button type="submit" size="lg" className="w-full">
              Złóż zamówienie
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}
