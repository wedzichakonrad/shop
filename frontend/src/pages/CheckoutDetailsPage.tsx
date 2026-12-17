import { zodResolver } from '@hookform/resolvers/zod'
import { shippingAddressSchema } from '@lumora/shared'
import { motion } from 'motion/react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router'
import { z } from 'zod'

import { onCardField, TextField } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { PageLoader } from '@/components/ui/Skeleton'
import { useAddresses } from '@/features/account/api'
import { useMe } from '@/features/auth/api'
import { useCart } from '@/features/cart/useCart'
import { CheckoutShell } from '@/features/checkout/components/CheckoutShell'
import { OrderSummaryCard } from '@/features/checkout/components/OrderSummaryCard'
import { useCheckoutStore } from '@/features/checkout/store'
import { cn } from '@/lib/cn'

const detailsSchema = z.object({
  email: z.string(),
  shipping: shippingAddressSchema,
  saveAddress: z.boolean(),
})
// Guests must give an e-mail; for logged-in customers the account e-mail is used.
const guestSchema = detailsSchema.extend({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'Podaj poprawny adres e-mail' })),
})

type DetailsValues = z.input<typeof detailsSchema>

export function CheckoutDetailsPage() {
  const cart = useCart()
  const { data: user, isPending: userPending } = useMe()

  if (cart.isPending || userPending) return <PageLoader />
  if (cart.items.length === 0) return <Navigate to="/koszyk" replace />

  return (
    <CheckoutShell
      step={1}
      title="Dane"
      count={cart.count}
      aside={<OrderSummaryCard summary={cart} editableDiscount={false} />}
    >
      {/* Remount when the session changes, so defaults follow the logged-in user. */}
      <DetailsForm key={user?.id ?? 'guest'} isGuest={!user} defaultName={user?.name ?? ''} />
    </CheckoutShell>
  )
}

function DetailsForm({ isGuest, defaultName }: { isGuest: boolean; defaultName: string }) {
  const saved = useCheckoutStore((state) => state.details)
  const setDetails = useCheckoutStore((state) => state.setDetails)
  const { data: addresses = [] } = useAddresses(!isGuest)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<DetailsValues, unknown, z.output<typeof detailsSchema>>({
    resolver: zodResolver(isGuest ? guestSchema : detailsSchema),
    defaultValues: saved ?? {
      email: '',
      shipping: { fullName: defaultName, street: '', postalCode: '', city: '', phone: '' },
      saveAddress: false,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setDetails(values)
    await navigate('/koszyk/platnosc')
  })

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Dane do zamówienia"
      className="space-y-6 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8"
    >
      {isGuest ? (
        <fieldset className="space-y-4">
          <legend className="mb-4 flex w-full flex-wrap items-baseline justify-between gap-2">
            <span className="headline text-3xl">Kontakt</span>
            <span className="text-sm text-muted">
              Masz konto?{' '}
              <Link
                to="/logowanie?next=%2Fkoszyk%2Fdane"
                className="text-ink underline underline-offset-4"
              >
                Zaloguj się
              </Link>
            </span>
          </legend>
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="ty@przyklad.pl"
            className={onCardField}
            hint="Wyślemy tu potwierdzenie i link do śledzenia zamówienia."
            error={errors.email?.message}
            {...register('email')}
          />
        </fieldset>
      ) : (
        addresses.length > 0 && (
          <fieldset>
            <legend className="mb-3 text-sm font-medium">Zapisane adresy</legend>
            <div className="flex flex-wrap gap-2">
              {addresses.map((entry) => (
                <motion.button
                  key={entry.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    reset({ ...getValues(), shipping: entry.address, saveAddress: false })
                  }}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm ring-1 ring-line transition-colors hover:ring-ink/40',
                  )}
                >
                  <Icon name="pin" className="size-4 text-accent" />
                  <span className="font-medium">{entry.label}</span>
                  <span className="text-muted">{entry.address.street}</span>
                </motion.button>
              ))}
            </div>
          </fieldset>
        )
      )}

      <fieldset className="space-y-4">
        <legend className="mb-4 headline text-3xl">Adres dostawy</legend>
        <TextField
          label="Imię i nazwisko"
          autoComplete="name"
          className={onCardField}
          error={errors.shipping?.fullName?.message}
          {...register('shipping.fullName')}
        />
        <TextField
          label="Ulica i numer"
          autoComplete="street-address"
          className={onCardField}
          error={errors.shipping?.street?.message}
          {...register('shipping.street')}
        />
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <TextField
            label="Kod pocztowy"
            autoComplete="postal-code"
            placeholder="00-000"
            inputMode="numeric"
            className={onCardField}
            error={errors.shipping?.postalCode?.message}
            {...register('shipping.postalCode')}
          />
          <TextField
            label="Miasto"
            autoComplete="address-level2"
            className={onCardField}
            error={errors.shipping?.city?.message}
            {...register('shipping.city')}
          />
        </div>
        <TextField
          label="Telefon"
          type="tel"
          autoComplete="tel"
          className={onCardField}
          error={errors.shipping?.phone?.message}
          {...register('shipping.phone')}
        />
        {!isGuest && (
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="size-4 accent-ink" {...register('saveAddress')} />
            Zapisz ten adres na koncie
          </label>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <Link to="/koszyk" className="group inline-flex items-center gap-2 font-medium">
          <Icon
            name="arrow-left"
            className="size-4 transition-transform group-hover:-translate-x-1"
          />
          Wróć do koszyka
        </Link>
        <button
          type="submit"
          className="group inline-flex h-14 cursor-pointer items-center gap-2 rounded-full bg-ink px-7 font-semibold text-canvas"
        >
          Dalej: płatność
          <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </form>
  )
}
