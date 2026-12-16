import { AnimatePresence } from 'motion/react'
import { Link } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { PageLoader } from '@/components/ui/Skeleton'
import { useMe } from '@/features/auth/api'
import { CartLineItem } from '@/features/cart/components/CartLineItem'
import { FreeShippingProgress } from '@/features/cart/components/FreeShippingProgress'
import { useCart } from '@/features/cart/useCart'
import { CheckoutForm } from '@/features/orders/components/CheckoutForm'
import { formatPrice } from '@/lib/format'

export function CartPage() {
  const { items, subtotal, shipping, total, isPending } = useCart()
  const { data: user } = useMe()

  if (isPending) return <PageLoader />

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
        <div className="grid gap-12 lg:grid-cols-[1fr_440px]">
          <div className="space-y-12">
            <ul className="space-y-6">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <CartLineItem key={item.productId} item={item} />
                ))}
              </AnimatePresence>
            </ul>

            {user ? (
              <section className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-10">
                <CheckoutForm total={total} />
              </section>
            ) : (
              <section className="rounded-3xl bg-accent-soft p-8 sm:p-10">
                <h2 className="font-display text-3xl">Prawie gotowe</h2>
                <p className="mt-2 text-muted">
                  Zaloguj się, aby złożyć zamówienie i śledzić jego status. Koszyk na Ciebie
                  poczeka.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/logowanie?next=%2Fkoszyk"
                    className="rounded-full bg-ink px-6 py-3 text-canvas"
                  >
                    Zaloguj się
                  </Link>
                  <Link
                    to="/rejestracja?next=%2Fkoszyk"
                    className="rounded-full bg-surface px-6 py-3 ring-1 ring-line"
                  >
                    Załóż konto
                  </Link>
                </div>
              </section>
            )}
          </div>

          <aside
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
          </aside>
        </div>
      )}
    </div>
  )
}
