import type { Product, ProductShape } from '@lumora/shared'
import { motion, type Variants } from 'motion/react'

import { cn } from '@/lib/cn'

interface ProductVisualProps {
  product: Pick<Product, 'palette' | 'shape' | 'name'>
  className?: string
  /** Gentle idle float, used on hero and detail views. */
  floating?: boolean
}

const shapeVariants: Variants = {
  rest: { y: 0, rotate: 0, scale: 1 },
  hover: { y: -12, rotate: -4, scale: 1.06 },
}

function Shape({
  shape,
  from,
  to,
  accent,
}: {
  shape: ProductShape
  from: string
  to: string
  accent: string
}) {
  const body = `linear-gradient(145deg, ${from} 0%, ${to} 55%, ${accent} 100%)`

  switch (shape) {
    case 'sphere':
      return (
        <div
          className="aspect-square w-1/2 rounded-full shadow-2xl"
          style={{
            background: `radial-gradient(circle at 30% 28%, ${from}, ${to} 55%, ${accent})`,
          }}
        />
      )
    case 'arch':
      return (
        <div
          className="aspect-[3/4] w-[42%] rounded-t-full rounded-b-[4cqw] shadow-2xl"
          style={{ background: body }}
        />
      )
    case 'ring':
      return (
        <div
          className="aspect-square w-1/2 rounded-full shadow-2xl"
          style={{
            background: `radial-gradient(circle, transparent 34%, ${to} 35%, ${accent} 70%)`,
          }}
        />
      )
    case 'pill':
      return (
        <div
          className="aspect-[1/2] w-[30%] rotate-12 rounded-full shadow-2xl"
          style={{ background: body }}
        />
      )
    case 'stack':
      return (
        <div className="flex w-1/2 flex-col items-center gap-[2.5cqw]">
          {[0.7, 0.85, 1].map((width) => (
            <div
              key={width}
              className="h-[11cqw] rounded-[3.5cqw] shadow-xl"
              style={{ width: `${width * 100}%`, background: body }}
            />
          ))}
        </div>
      )
  }
}

export function ProductVisual({ product, className, floating = false }: ProductVisualProps) {
  const [from, to, accent] = product.palette

  return (
    <div
      role="img"
      aria-label={product.name}
      className={cn(
        '@container relative isolate grid place-items-center overflow-hidden',
        className,
      )}
      style={{ background: `radial-gradient(120% 90% at 50% 10%, ${from}, ${to}55 70%, ${from})` }}
    >
      <div className="pointer-events-none absolute inset-0 grain" />
      {/* Shapes are sized in container units (cqw), so they scale from cart thumbnails to hero tiles. */}
      <motion.div
        variants={shapeVariants}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="flex w-full justify-center"
      >
        <motion.div
          className="flex w-full justify-center"
          animate={floating ? { y: [0, -14, 0] } : undefined}
          transition={floating ? { duration: 6, repeat: Infinity, ease: 'easeInOut' } : undefined}
        >
          <Shape shape={product.shape} from={from} to={to} accent={accent} />
        </motion.div>
      </motion.div>
      <div
        className="absolute bottom-[14%] left-1/2 h-4 w-2/5 -translate-x-1/2 rounded-full blur-xl"
        style={{ background: `${accent}55` }}
      />
    </div>
  )
}
