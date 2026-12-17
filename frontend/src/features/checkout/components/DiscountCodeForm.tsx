import { discountLabel, discountProblem } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { Icon } from '@/components/ui/Icon'
import { useCheckDiscount } from '@/features/cart/discounts'
import { useCartStore } from '@/features/cart/store'
import { isApiError } from '@/lib/api'

export function DiscountCodeForm({ subtotal }: { subtotal: number }) {
  const discount = useCartStore((state) => state.discount)
  const setDiscount = useCartStore((state) => state.setDiscount)
  const check = useCheckDiscount()
  const [code, setCode] = useState('')

  if (discount) {
    const problem = discountProblem(discount, subtotal)
    return (
      <div className="rounded-2xl bg-accent-soft/60 p-3 pl-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm">
            <Icon name="tag" className="size-4 text-accent" />
            <span className="font-mono font-medium">{discount.code}</span>
            <span className="text-muted">{discountLabel(discount)}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setDiscount(null)
            }}
            className="cursor-pointer text-sm underline underline-offset-4"
          >
            Usuń kod
          </button>
        </div>
        {problem && <p className="mt-1 text-sm text-red-700">{problem}</p>}
      </div>
    )
  }

  const error = check.error
    ? isApiError(check.error, 404)
      ? 'Nie znamy takiego kodu'
      : isApiError(check.error, 400)
        ? 'Kod może zawierać tylko litery i cyfry'
        : check.error.message
    : null

  return (
    <form
      aria-label="Kod rabatowy"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.trim() === '') return
        check.mutate(code, {
          onSuccess: (found) => {
            setDiscount(found)
            setCode('')
          },
        })
      }}
    >
      <div className="flex items-center rounded-full bg-field p-1 pl-4 ring-1 ring-line/60 focus-within:ring-ink">
        <input
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            check.reset()
          }}
          placeholder="Kod rabatowy"
          aria-label="Kod rabatowy"
          aria-invalid={error ? true : undefined}
          className="h-10 min-w-0 flex-1 bg-transparent text-sm uppercase outline-none placeholder:text-muted/70 placeholder:normal-case"
        />
        <button
          type="submit"
          disabled={check.isPending}
          className="h-10 cursor-pointer rounded-full bg-ink px-5 text-sm font-medium text-canvas disabled:opacity-50"
        >
          Użyj
        </button>
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 pl-4 text-sm text-red-700"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  )
}
