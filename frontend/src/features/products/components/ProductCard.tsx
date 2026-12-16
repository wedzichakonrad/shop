import { CATEGORY_LABELS, type Product } from '@lumora/shared'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { formatPrice } from '@/lib/format'

import { ProductVisual } from './ProductVisual'
import { Rating } from './Rating'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.article
      layout
      initial="rest"
      animate="rest"
      whileHover="hover"
      className="group relative flex flex-col"
    >
      <Link
        to={`/produkt/${product.slug}`}
        className="relative block overflow-hidden rounded-3xl"
        aria-label={`${product.name}, ${formatPrice(product.price)}`}
      >
        <ProductVisual
          product={product}
          className="aspect-[4/5] transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
        {product.stock === 0 ? (
          <span className="absolute top-4 left-4 rounded-full bg-ink/80 px-3 py-1 text-xs font-medium text-canvas backdrop-blur">
            Wyprzedane
          </span>
        ) : (
          product.isNew && (
            <span className="absolute top-4 left-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-medium backdrop-blur">
              Nowość
            </span>
          )
        )}
      </Link>

      <div className="absolute right-4 bottom-[6.5rem] translate-y-3 opacity-0 transition duration-500 ease-out-expo group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100">
        <AddToCartButton
          productId={product.id}
          productName={product.name}
          disabled={product.stock === 0}
          className="shadow-lg"
        />
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">
            {CATEGORY_LABELS[product.category]}
          </p>
          <h3 className="mt-1 font-display text-xl">{product.name}</h3>
          <Rating value={product.rating} />
        </div>
        <p className="font-medium tabular-nums">{formatPrice(product.price)}</p>
      </div>
    </motion.article>
  )
}
