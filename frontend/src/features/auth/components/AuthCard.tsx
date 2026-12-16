import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { ProductVisual } from '@/features/products/components/ProductVisual'

const visual = {
  name: '',
  shape: 'sphere',
  palette: ['#fbe4d8', '#e08e6d', '#7a3b2e'],
} as const

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: ReactNode
  children: ReactNode
}) {
  return (
    <div className="container-page grid min-h-[75dvh] items-center gap-12 lg:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:block"
        aria-hidden="true"
      >
        <ProductVisual product={visual} floating className="aspect-square rounded-[2.5rem]" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-md"
      >
        <h1 className="font-display text-5xl tracking-tight">{title}</h1>
        <p className="mt-3 text-muted">{subtitle}</p>
        <div className="mt-10">{children}</div>
      </motion.div>
    </div>
  )
}
