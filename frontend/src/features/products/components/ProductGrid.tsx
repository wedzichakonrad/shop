import type { Product } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'

import { ProductCard } from './ProductCard'

export function ProductGrid({ products }: { products: readonly Product[] }) {
  return (
    <motion.ul
      layout
      className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-4"
    >
      <AnimatePresence mode="popLayout">
        {products.map((product, index) => (
          <motion.li
            key={product.id}
            layout
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            transition={{
              duration: 0.6,
              delay: Math.min(index, 8) * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <ProductCard product={product} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}
