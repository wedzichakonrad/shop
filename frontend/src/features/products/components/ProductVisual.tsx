import type { Palette, Product, ProductShape } from '@lumora/shared'
import { motion, type Variants } from 'motion/react'

import { cn } from '@/lib/cn'

/** `detail` is a close-up crop, `night` shows the object in a dark room (lamps glow). */
export type VisualView = 'default' | 'detail' | 'night'

interface ProductVisualProps {
  product: Pick<Product, 'shape' | 'name' | 'category' | 'colors'>
  /** Defaults to the product's first color. */
  palette?: Palette
  view?: VisualView
  className?: string
  /** Gentle idle float, used on hero and detail views. */
  floating?: boolean
  /** Decorative copies (e.g. thumbnails next to the main image) are hidden from screen readers. */
  decorative?: boolean
}

const shapeVariants: Variants = {
  rest: { y: 0, rotate: 0, scale: 1 },
  hover: { y: -10, rotate: -3, scale: 1.05 },
}

interface ShapeProps {
  shape: ProductShape
  palette: Palette
  pendant: boolean
  glow: boolean
}

/** Just the object, without a backdrop. Size the wrapper with `@container` to scale it. */
export function Shape({ shape, palette: [from, to, accent], pendant, glow }: ShapeProps) {
  const body = `linear-gradient(145deg, ${from} 0%, ${to} 55%, ${accent} 100%)`
  const glowShadow = glow ? `0 0 12cqw 2cqw ${to}aa, 0 0 3cqw ${from}` : undefined

  switch (shape) {
    case 'sphere':
      return (
        <div className="relative aspect-square w-[46%]">
          {pendant && (
            <span className="absolute bottom-[96%] left-1/2 h-[300%] w-px -translate-x-1/2 bg-ink/40" />
          )}
          <div
            className="size-full rounded-full shadow-2xl"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${from}, ${to} 58%, ${accent})`,
              boxShadow: glowShadow,
            }}
          />
        </div>
      )
    case 'arch':
      return (
        <div
          className="aspect-[3/4] w-[40%] rounded-t-full rounded-b-[1cqw] shadow-2xl"
          style={{ background: body, boxShadow: glowShadow }}
        />
      )
    case 'ring':
      return (
        <div
          className="aspect-square w-[52%] rounded-full shadow-2xl"
          style={{
            background: `radial-gradient(circle, transparent 33%, ${from} 35%, ${to} 50%, ${accent} 72%)`,
            boxShadow: glowShadow,
          }}
        />
      )
    case 'pill':
      return (
        <div
          className="aspect-[2/3] w-[24%] rounded-[3cqw] shadow-2xl"
          style={{
            background: `linear-gradient(90deg, ${accent} 0%, ${to} 40%, ${from} 60%, ${to} 80%, ${accent} 100%)`,
            boxShadow: glowShadow,
          }}
        />
      )
    case 'stack':
      return (
        <div className="flex w-[54%] flex-col items-center gap-[2.2cqw]">
          {[0.75, 0.85, 1].map((width) => (
            <div
              key={width}
              className="h-[10cqw] rounded-full shadow-xl"
              style={{
                width: `${width * 100}%`,
                background: `linear-gradient(90deg, ${from}, ${to} 60%, ${accent})`,
                boxShadow: glowShadow,
              }}
            />
          ))}
        </div>
      )
  }
}

/** Muted, almost flat backdrop derived from the palette, as in the product photography. */
const backdrop = ([from, to]: Palette) =>
  `color-mix(in oklab, color-mix(in oklab, ${from} 78%, ${to}) 86%, #b8b0a2)`

export function ProductVisual({
  product,
  palette = product.colors[0].palette,
  view = 'default',
  className,
  floating = false,
  decorative = false,
}: ProductVisualProps) {
  const [, to, accent] = palette
  const night = view === 'night'
  const isLamp = product.category === 'oswietlenie'

  return (
    <div
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : product.name}
      aria-hidden={decorative || undefined}
      className={cn(
        '@container relative isolate grid place-items-center overflow-hidden transition-colors duration-500',
        className,
      )}
      style={{
        background: night
          ? `radial-gradient(60% 50% at 50% 50%, ${to}55, #1b1814 70%)`
          : backdrop(palette),
      }}
    >
      <div className="pointer-events-none absolute inset-0 grain" />
      {/* Shapes are sized in container units (cqw), so they scale from cart thumbnails to hero tiles. */}
      <motion.div
        variants={shapeVariants}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className={cn(
          'flex w-full justify-center',
          view === 'detail' && 'translate-y-[38%] scale-[1.9]',
          night && 'scale-75',
        )}
      >
        <motion.div
          className="flex w-full justify-center"
          animate={floating ? { y: [0, -12, 0] } : undefined}
          transition={floating ? { duration: 6, repeat: Infinity, ease: 'easeInOut' } : undefined}
        >
          <Shape
            shape={product.shape}
            palette={palette}
            pendant={isLamp && product.shape === 'sphere' && view !== 'detail'}
            glow={night && isLamp}
          />
        </motion.div>
      </motion.div>
      {!night && view !== 'detail' && (
        <div
          className="absolute bottom-[13%] left-1/2 h-[4cqw] w-2/5 -translate-x-1/2 rounded-full blur-xl"
          style={{ background: `${accent}44` }}
        />
      )}
    </div>
  )
}
