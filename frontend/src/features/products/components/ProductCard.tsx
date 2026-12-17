import { CATEGORY_LABELS, formatProductNumber, type Product } from '@lumora/shared'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { formatPrice } from '@/lib/format'

import { ProductVisual } from './ProductVisual'

interface ProductCardProps {
  product: Product
  /** Hide the catalog number, e.g. in the "Nowości" row on the home page. */
  showNumber?: boolean
}

export function ProductCard({ product, showNumber = true }: ProductCardProps) {
  const soldOut = product.stock === 0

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
        className="relative block overflow-hidden rounded-[1.75rem]"
        aria-label={`${product.name}, ${formatPrice(product.price)}`}
      >
        <ProductVisual
          product={product}
          className="aspect-square transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
        {showNumber && (
          <span className="absolute top-4 left-4 label-mono text-ink/70">
            {formatProductNumber(product.number)}
          </span>
        )}
        {soldOut ? (
          <span className="absolute top-3.5 right-3.5 rounded-full bg-ink px-2.5 py-1 label-mono text-[10px] text-canvas">
            Wyprzedane
          </span>
        ) : (
          product.isNew && (
            <span
              className={`absolute top-3.5 rounded-full bg-accent px-2.5 py-1 label-mono text-[10px] text-white ${showNumber ? 'right-3.5' : 'left-3.5'}`}
            >
              Nowość
            </span>
          )
        )}
      </Link>

      {!soldOut && (
        <div className="absolute right-3.5 bottom-[4.25rem] transition duration-500 ease-out-expo group-hover:scale-110">
          <AddToCartButton
            compact
            productId={product.id}
            colorId={product.colors[0].id}
            productName={product.name}
            className="shadow-lg"
          />
        </div>
      )}

      <div className="mt-3.5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold tracking-tight">{product.name}</h3>
          <p className="mt-1 label-mono text-[10px] text-muted">
            {CATEGORY_LABELS[product.category]}
          </p>
        </div>
        <p className="font-mono text-sm whitespace-nowrap">{formatPrice(product.price)}</p>
      </div>
    </motion.article>
  )
}
