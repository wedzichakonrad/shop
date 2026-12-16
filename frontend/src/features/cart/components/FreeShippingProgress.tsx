import { FREE_SHIPPING_THRESHOLD } from '@lumora/shared'
import { motion } from 'motion/react'

import { formatPrice } from '@/lib/format'

export function FreeShippingProgress({ subtotal }: { subtotal: number }) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD)

  return (
    <div>
      <p className="text-sm">
        {remaining === 0 ? (
          <>🎉 Masz darmową dostawę!</>
        ) : (
          <>
            Brakuje <strong className="tabular-nums">{formatPrice(remaining)}</strong> do darmowej
            dostawy
          </>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <motion.div
          className="h-full origin-left rounded-full bg-accent"
          initial={false}
          animate={{ scaleX: progress }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  )
}
