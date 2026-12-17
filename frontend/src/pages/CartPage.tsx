import { AnimatePresence, motion } from 'motion/react'
import { Link, useNavigate } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { PageLoader } from '@/components/ui/Skeleton'
import { useMe } from '@/features/auth/api'
import { CartLineItem } from '@/features/cart/components/CartLineItem'
import { useCart } from '@/features/cart/useCart'
import { CheckoutShell } from '@/features/checkout/components/CheckoutShell'
import { OrderSummaryCard } from '@/features/checkout/components/OrderSummaryCard'

export function CartPage() {
  const cart = useCart()
  const { data: user } = useMe()
  const navigate = useNavigate()
  const hasStockProblem = cart.items.some((item) => item.quantity > item.product.stock)

  if (cart.isPending) return <PageLoader />

  if (cart.items.length === 0) {
    return (
      <CheckoutShell step={0} title="Koszyk" count={0}>
        <div className="rounded-[1.75rem] border border-dashed border-line py-24 text-center">
          <p className="headline text-3xl">Koszyk jest pusty</p>
          <p className="mt-2 text-muted">Dodaj coś, co sprawi, że dom zwolni.</p>
          <Link
            to="/sklep"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-canvas"
          >
            Przeglądaj kolekcję
          </Link>
        </div>
      </CheckoutShell>
    )
  }

  return (
    <CheckoutShell
      step={0}
      title="Koszyk"
      count={cart.count}
      aside={
        <OrderSummaryCard
          summary={cart}
          action={
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={hasStockProblem}
              onClick={() => void navigate('/koszyk/dane')}
              className="group flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent font-semibold text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Przejdź do płatności
              <Icon
                name="arrow"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </motion.button>
          }
        >
          {hasStockProblem && (
            <p className="mt-3 text-sm text-red-700">
              Zmniejsz ilość produktów, których brakuje w magazynie.
            </p>
          )}
          {!user && (
            <p className="mt-4 text-sm text-muted">
              Masz konto?{' '}
              <Link
                to="/logowanie?next=%2Fkoszyk%2Fdane"
                className="text-ink underline underline-offset-4"
              >
                Zaloguj się
              </Link>
              , żeby zobaczyć zamówienie w historii.
            </p>
          )}
        </OrderSummaryCard>
      }
    >
      <ul className="border-t border-line">
        <AnimatePresence initial={false}>
          {cart.items.map((item) => (
            <CartLineItem key={`${item.productId}:${item.colorId}`} item={item} large />
          ))}
        </AnimatePresence>
      </ul>
      <Link to="/sklep" className="group mt-6 inline-flex items-center gap-2 font-medium">
        <Icon
          name="arrow-left"
          className="size-4 transition-transform group-hover:-translate-x-1"
        />
        Kontynuuj zakupy
      </Link>
    </CheckoutShell>
  )
}
