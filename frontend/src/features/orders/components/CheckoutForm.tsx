import { zodResolver } from '@hookform/resolvers/zod'
import { createOrderSchema, PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from '@lumora/shared'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import type { z } from 'zod'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { useMe } from '@/features/auth/api'
import { useCartStore } from '@/features/cart/store'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { applyServerErrors } from '@/lib/forms'

import { useCreateOrder } from '../api'

const checkoutSchema = createOrderSchema.omit({ items: true })
type CheckoutValues = z.input<typeof checkoutSchema>

export function CheckoutForm({ total }: { total: number }) {
  const { data: user } = useMe()
  const lines = useCartStore((state) => state.lines)
  const clearCart = useCartStore((state) => state.clear)
  const createOrder = useCreateOrder()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<CheckoutValues, unknown, z.output<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shipping: { fullName: user?.name ?? '', street: '', postalCode: '', city: '', phone: '' },
      paymentMethod: 'blik',
      note: '',
    },
  })
  const paymentMethod = useWatch({ control, name: 'paymentMethod' })

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      const order = await createOrder.mutateAsync({ ...values, items: lines })
      clearCart()
      await navigate(`/konto/zamowienia/${order.id}`, { state: { justPlaced: true } })
    } catch (error) {
      setFormError(applyServerErrors(error, setError))
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Dane do zamówienia" className="space-y-8">
      <fieldset className="space-y-5">
        <legend className="mb-5 font-display text-2xl">Adres dostawy</legend>
        <TextField
          label="Imię i nazwisko"
          autoComplete="name"
          error={errors.shipping?.fullName?.message}
          {...register('shipping.fullName')}
        />
        <TextField
          label="Ulica i numer"
          autoComplete="street-address"
          error={errors.shipping?.street?.message}
          {...register('shipping.street')}
        />
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <TextField
            label="Kod pocztowy"
            autoComplete="postal-code"
            placeholder="00-000"
            inputMode="numeric"
            error={errors.shipping?.postalCode?.message}
            {...register('shipping.postalCode')}
          />
          <TextField
            label="Miasto"
            autoComplete="address-level2"
            error={errors.shipping?.city?.message}
            {...register('shipping.city')}
          />
        </div>
        <TextField
          label="Telefon"
          type="tel"
          autoComplete="tel"
          error={errors.shipping?.phone?.message}
          {...register('shipping.phone')}
        />
      </fieldset>

      <fieldset>
        <legend className="mb-4 font-display text-2xl">Płatność</legend>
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
                value={method}
                className="sr-only"
                {...register('paymentMethod')}
              />
              {paymentMethod === method && (
                <motion.span
                  layoutId="payment-dot"
                  className="absolute top-4 right-4 size-2.5 rounded-full bg-accent"
                />
              )}
              <span className="font-medium">{PAYMENT_METHOD_LABELS[method]}</span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          To sklep demonstracyjny: żadna płatność nie zostanie pobrana.
        </p>
      </fieldset>

      <TextAreaField
        label="Uwagi do zamówienia (opcjonalnie)"
        className="min-h-24"
        maxLength={500}
        error={errors.note?.message}
        {...register('note')}
      />

      <Alert>{formError}</Alert>
      <Button type="submit" size="lg" className="w-full" disabled={createOrder.isPending}>
        {createOrder.isPending ? 'Składanie zamówienia…' : `Zamawiam i płacę ${formatPrice(total)}`}
      </Button>
    </form>
  )
}
