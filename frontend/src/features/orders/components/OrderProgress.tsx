import { ORDER_FLOW, ORDER_STATUS_LABELS, type OrderStatus } from '@lumora/shared'
import { motion } from 'motion/react'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

const LAST = ORDER_FLOW.length - 1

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

  return (
    <div
      aria-label={`Postęp zamówienia: ${ORDER_STATUS_LABELS[status]}`}
      role="img"
      // The track and the steps share the same inset box, so step i sits exactly at i / LAST
      // of the track width and the filled bar always ends at the centre of the current step.
      className="relative mx-3 h-6 sm:h-14"
    >
      <div className="absolute inset-x-0 top-2.5 h-1 rounded-full bg-line">
        <motion.div
          className="absolute inset-0 origin-left rounded-full bg-accent"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: current / LAST }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </div>
      <ol>
        {ORDER_FLOW.map((step, index) => {
          const done = index <= current
          return (
            <li
              key={step}
              style={{ left: `${(index / LAST) * 100}%` }}
              className={cn(
                'absolute top-0 flex flex-col gap-2',
                index === 0 && '-translate-x-3 items-start',
                index === LAST && 'translate-x-[calc(-100%+0.75rem)] items-end',
                index !== 0 && index !== LAST && '-translate-x-1/2 items-center',
              )}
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
                  'grid size-6 place-items-center rounded-full ring-4 ring-surface',
                  done ? 'bg-accent text-white' : 'bg-line',
                )}
              >
                {done && <Icon name="check" className="size-3.5" />}
              </motion.span>
              <span
                className={cn(
                  'text-xs whitespace-nowrap max-sm:hidden',
                  done ? 'text-ink' : 'text-muted',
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
