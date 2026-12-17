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
      <div className="relative">
        <Link
          to={`/produkt/${product.slug}`}
          className="relative block overflow-hidden rounded-[1.25rem] sm:rounded-[1.75rem]"
          aria-label={`${product.name}, ${formatPrice(product.price)}`}
        >
          <ProductVisual
            product={product}
            className="aspect-square transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
          {showNumber && (
            <span className="absolute top-3 left-3 label-mono text-[10px] text-ink/70 sm:top-4 sm:left-4 sm:text-[0.6875rem]">
              {formatProductNumber(product.number)}
            </span>
          )}
          {soldOut ? (
            <span className="absolute top-2.5 right-2.5 rounded-full bg-ink px-2 py-1 label-mono text-[9px] text-canvas sm:top-3.5 sm:right-3.5 sm:px-2.5 sm:text-[10px]">
              Wyprzedane
            </span>
          ) : (
            product.isNew && (
              <span
                className={`absolute top-2.5 rounded-full bg-accent px-2 py-1 label-mono text-[9px] text-white sm:top-3.5 sm:px-2.5 sm:text-[10px] ${showNumber ? 'right-2.5 sm:right-3.5' : 'left-2.5 sm:left-3.5'}`}
              >
                Nowość
              </span>
            )
          )}
        </Link>

        {!soldOut && (
          <div className="absolute right-2.5 bottom-2.5 transition duration-500 ease-out-expo group-hover:scale-110 sm:right-3.5 sm:bottom-3.5">
            <AddToCartButton
              compact
              productId={product.id}
              colorId={product.colors[0].id}
              productName={product.name}
              className="shadow-lg"
            />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-0.5 sm:mt-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <h3 className="leading-tight font-semibold tracking-tight">{product.name}</h3>
          <p className="mt-1 label-mono text-[10px] text-muted max-sm:hidden">
            {CATEGORY_LABELS[product.category]}
          </p>
        </div>
        <p className="font-mono text-sm whitespace-nowrap max-sm:text-[0.8125rem] max-sm:text-muted">
          {formatPrice(product.price)}
        </p>
      </div>
    </motion.article>
  )
}
