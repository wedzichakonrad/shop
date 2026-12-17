import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

import type { CartSummary } from '@/features/cart/store'
import { formatPrice } from '@/lib/format'

import { DiscountCodeForm } from './DiscountCodeForm'

interface OrderSummaryCardProps {
  summary: CartSummary
  children?: ReactNode
  /** The code can be changed only on the first step, later it is just shown. */
  editableDiscount?: boolean
}

export function OrderSummaryCard({
  summary,
  children,
  editableDiscount = true,
}: OrderSummaryCardProps) {
  return (
    <aside
      aria-label="Podsumowanie"
      className="h-fit rounded-[1.75rem] bg-surface p-6 ring-1 ring-line lg:sticky lg:top-28"
    >
      <h2 className="headline text-3xl">Podsumowanie</h2>
      {editableDiscount && (
        <div className="mt-5">
          <DiscountCodeForm subtotal={summary.subtotal} />
        </div>
      )}
      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>Produkty ({summary.count})</dt>
          <dd className="font-mono">{formatPrice(summary.subtotal)}</dd>
        </div>
        {summary.discount > 0 && (
          <div className="flex justify-between text-accent">
            <dt>Rabat</dt>
            <dd className="font-mono">−{formatPrice(summary.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Dostawa</dt>
          <dd className="font-mono">
            {summary.shipping === 0 ? 'Gratis' : formatPrice(summary.shipping)}
          </dd>
        </div>
        {summary.remainingForFreeShipping > 0 && (
          <p className="text-xs text-muted">
            Brakuje {formatPrice(summary.remainingForFreeShipping)} do darmowej dostawy.
          </p>
        )}
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
        <span className="font-semibold">Razem</span>
        <span className="relative overflow-hidden font-mono text-2xl">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={summary.total}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="inline-block"
            >
              {formatPrice(summary.total)}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      {children && <div className="mt-5">{children}</div>}
    </aside>
  )
}
