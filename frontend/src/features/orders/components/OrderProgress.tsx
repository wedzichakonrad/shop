import { ORDER_FLOW, ORDER_STATUS_LABELS, type OrderStatus } from '@lumora/shared'
import { motion } from 'motion/react'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

/** Horizontal tracker of the happy path: pending → paid → processing → shipped → delivered. */
export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') {
    return (
      <p className="rounded-2xl bg-stone-100 px-5 py-4 text-stone-700">
        To zamówienie zostało anulowane.
      </p>
    )
  }

  const current = ORDER_FLOW.indexOf(status)
  const progress = current / (ORDER_FLOW.length - 1)

  return (
    <div aria-label={`Postęp zamówienia: ${ORDER_STATUS_LABELS[status]}`} role="img">
      <div className="relative mx-4 h-1 rounded-full bg-line">
        <motion.div
          className="absolute inset-y-0 left-0 origin-left rounded-full bg-accent"
          style={{ width: '100%' }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </div>
      <ol className="-mt-3.5 flex justify-between">
        {ORDER_FLOW.map((step, index) => {
          const done = index <= current
          return (
            <li
              key={step}
              className="flex w-0 flex-1 flex-col items-center gap-2 first:items-start last:items-end"
            >
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: 0.2 + index * 0.12,
                  type: 'spring',
                  stiffness: 400,
                  damping: 20,
                }}
                className={cn(
                  'grid size-6 place-items-center rounded-full ring-4 ring-canvas',
                  done ? 'bg-accent text-white' : 'bg-line',
                )}
              >
                {done && <Icon name="check" className="size-3.5" />}
              </motion.span>
              <span
                className={cn(
                  'text-center text-xs',
                  done ? 'text-ink' : 'text-muted',
                  'max-sm:hidden',
                )}
              >
                {ORDER_STATUS_LABELS[step]}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
