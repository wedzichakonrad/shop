import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS, type PaymentMethod } from '@lumora/shared'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'

import { Alert } from '@/components/ui/Alert'
import { onCardField, TextAreaField } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { PageLoader } from '@/components/ui/Skeleton'
import { useSaveAddress } from '@/features/account/api'
import { useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { useCart } from '@/features/cart/useCart'
import { CheckoutShell } from '@/features/checkout/components/CheckoutShell'
import { OrderSummaryCard } from '@/features/checkout/components/OrderSummaryCard'
import { useCheckoutStore } from '@/features/checkout/store'
import { useCreateOrder } from '@/features/orders/api'
import { isApiError } from '@/lib/api'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'

const METHOD_HINTS: Record<PaymentMethod, string> = {
  blik: 'Kod z aplikacji banku, płatność od razu.',
  transfer: 'Szybki przelew online lub tradycyjny.',
  cod: 'Płacisz kurierowi przy odbiorze.',
}

export function CheckoutPaymentPage() {
  const cart = useCart()
  const { data: user, isPending: userPending } = useMe()
  const details = useCheckoutStore((state) => state.details)
  const paymentMethod = useCheckoutStore((state) => state.paymentMethod)
  const setPaymentMethod = useCheckoutStore((state) => state.setPaymentMethod)
  const resetCheckout = useCheckoutStore((state) => state.reset)
  const clearCart = useCartStore((state) => state.clear)
  const setDiscount = useCartStore((state) => state.setDiscount)
  const createOrder = useCreateOrder()
  const saveAddress = useSaveAddress()
  const navigate = useNavigate()
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')
  // Once the order exists this page is on its way out; it must not redirect on the emptied cart.
  const [placed, setPlaced] = useState(false)

  if (cart.isPending || userPending || placed) return <PageLoader />
  if (cart.items.length === 0) return <Navigate to="/koszyk" replace />
  if (!details || (!user && details.email === '')) return <Navigate to="/koszyk/dane" replace />

  const placeOrder = async () => {
    setFormError('')
    try {
      const { order, accessToken } = await createOrder.mutateAsync({
        items: cart.items.map(({ productId, colorId, quantity }) => ({
          productId,
          colorId,
          quantity,
        })),
        ...(user ? {} : { email: details.email }),
        shipping: details.shipping,
        paymentMethod,
        ...(cart.discountCode ? { discountCode: cart.discountCode.code } : {}),
        ...(note.trim() ? { note } : {}),
      })
      if (user && details.saveAddress) {
        saveAddress.mutate({
          input: { label: details.shipping.city, address: details.shipping, isDefault: false },
        })
      }
      const path = accessToken
        ? `/zamowienie/${order.id}?token=${encodeURIComponent(accessToken)}`
        : `/konto/zamowienia/${order.id}`
      setPlaced(true)
      clearCart()
      resetCheckout()
      await navigate(path, { state: { justPlaced: true } })
    } catch (error) {
      if (isApiError(error) && error.fields.discountCode) setDiscount(null)
      setFormError(
        isApiError(error)
          ? (Object.values(error.fields)[0] ?? error.message)
          : 'Coś poszło nie tak. Spróbuj ponownie.',
      )
    }
  }

  return (
    <CheckoutShell
      step={2}
      title="Płatność"
      count={cart.count}
      aside={
        <OrderSummaryCard
          summary={cart}
          editableDiscount={false}
          action={
            <motion.button
              type="submit"
              form="payment-form"
              whileTap={{ scale: 0.97 }}
              disabled={createOrder.isPending}
              className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent font-semibold text-white transition-colors hover:bg-accent/90 disabled:opacity-60"
            >
              {createOrder.isPending
                ? 'Składanie zamówienia…'
                : `Zamawiam i płacę ${formatPrice(cart.total)}`}
            </motion.button>
          }
        >
          <p className="mt-3 text-xs text-muted">
            To sklep demonstracyjny: żadna płatność nie zostanie pobrana.
          </p>
        </OrderSummaryCard>
      }
    >
      <form
        id="payment-form"
        aria-label="Płatność"
        onSubmit={(event) => {
          event.preventDefault()
          void placeOrder()
        }}
        className="space-y-6 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8"
      >
        <section className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-field p-5">
          <div>
            <p className="label-mono text-muted">Dostawa do</p>
            <address className="mt-2 leading-relaxed not-italic">
              <strong className="font-semibold">{details.shipping.fullName}</strong>
              <br />
              {details.shipping.street}, {details.shipping.postalCode} {details.shipping.city}
              <br />
              <span className="text-muted">
                tel. {details.shipping.phone}
                {!user && ` · ${details.email}`}
              </span>
            </address>
          </div>
          <Link to="/koszyk/dane" className="text-sm underline underline-offset-4">
            Zmień
          </Link>
        </section>

        <fieldset>
          <legend className="mb-4 headline text-3xl">Metoda płatności</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method}
                className={cn(
                  'relative cursor-pointer rounded-2xl p-4 ring-1 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
                  paymentMethod === method ? 'ring-2 ring-ink' : 'ring-line hover:ring-ink/30',
                )}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={() => {
                    setPaymentMethod(method)
                  }}
                  className="sr-only"
                />
                {paymentMethod === method && (
                  <motion.span
                    layoutId="payment-dot"
                    className="absolute top-4 right-4 size-2.5 rounded-full bg-accent"
                  />
                )}
                <span className="block font-semibold">{PAYMENT_METHOD_LABELS[method]}</span>
                <span className="mt-1 block text-sm text-muted">{METHOD_HINTS[method]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <TextAreaField
          label="Uwagi do zamówienia (opcjonalnie)"
          className={cn('min-h-24', onCardField)}
          maxLength={500}
          value={note}
          onChange={(event) => {
            setNote(event.target.value)
          }}
        />

        <Alert>{formError}</Alert>

        <Link to="/koszyk/dane" className="group inline-flex items-center gap-2 font-medium">
          <Icon
            name="arrow-left"
            className="size-4 transition-transform group-hover:-translate-x-1"
          />
          Wróć do danych
        </Link>
      </form>
    </CheckoutShell>
  )
}
