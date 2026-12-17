import { CATEGORY_LABELS, formatProductNumber, MAX_QUANTITY } from '@lumora/shared'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { ProductVisual } from '@/features/products/components/ProductVisual'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'

import { type CartItem, useCartStore } from '../store'
import { QuantityStepper } from './QuantityStepper'

interface CartLineItemProps {
  item: CartItem
  onNavigate?: () => void
  /** Larger row for the cart page; the drawer uses the compact one. */
  large?: boolean
}

export function CartLineItem({ item, onNavigate, large = false }: CartLineItemProps) {
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const { product, color } = item
  const key = { productId: product.id, colorId: color.id }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40, height: 0, paddingBlock: 0, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn('flex gap-4', large && 'gap-5 border-b border-line py-4')}
    >
      <Link
        to={`/produkt/${product.slug}?kolor=${color.id}`}
        onClick={onNavigate}
        className="shrink-0"
      >
        <ProductVisual
          product={product}
          palette={color.palette}
          className={cn('rounded-2xl', large ? 'size-24 sm:size-28' : 'size-24')}
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row">
        <div className="min-w-0">
          <p className="label-mono text-[10px] text-muted">
            {formatProductNumber(product.number)} · {CATEGORY_LABELS[product.category]} ·{' '}
            {color.name}
          </p>
          <h3 className={cn('font-semibold tracking-tight', large ? 'mt-1 text-2xl' : 'text-lg')}>
            {product.name}
          </h3>
          {item.quantity > product.stock && (
            <p className="text-sm text-red-600">
              {product.stock === 0 ? 'Wyprzedane' : `Dostępne tylko ${product.stock} szt.`}
            </p>
          )}
          <button
            type="button"
            aria-label={`Usuń ${product.name} (${color.name}) z koszyka`}
            onClick={() => {
              removeItem(key)
            }}
            className="mt-1 cursor-pointer text-sm underline underline-offset-4 hover:text-accent"
          >
            Usuń
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <span className="font-mono text-sm">{formatPrice(item.lineTotal)}</span>
          <QuantityStepper
            label={`Ilość: ${product.name}`}
            value={item.quantity}
            max={Math.max(item.quantity, Math.min(MAX_QUANTITY, product.stock))}
            onChange={(quantity) => {
              setQuantity(key, quantity)
            }}
          />
        </div>
      </div>
    </motion.li>
  )
}
