import { MAX_QUANTITY } from '@lumora/shared'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { ProductVisual } from '@/features/products/components/ProductVisual'
import { formatPrice } from '@/lib/format'

import { type CartItem, useCartStore } from '../store'
import { QuantityStepper } from './QuantityStepper'

interface CartLineItemProps {
  item: CartItem
  onNavigate?: () => void
}

export function CartLineItem({ item, onNavigate }: CartLineItemProps) {
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const { product } = item

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="flex gap-4"
    >
      <Link to={`/produkt/${product.slug}`} onClick={onNavigate} className="shrink-0">
        <ProductVisual product={product} className="size-24 rounded-2xl" />
      </Link>
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex justify-between gap-2">
          <div>
            <h3 className="font-display text-lg leading-tight">{product.name}</h3>
            <p className="text-sm text-muted">{formatPrice(product.price)}</p>
            {item.quantity > product.stock && (
              <p className="text-sm text-red-600">
                {product.stock === 0 ? 'Wyprzedane' : `Dostępne tylko ${product.stock} szt.`}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label={`Usuń ${product.name} z koszyka`}
            onClick={() => {
              removeItem(product.id)
            }}
            className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
          >
            <Icon name="trash" className="size-4" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <QuantityStepper
            label={`Ilość: ${product.name}`}
            value={item.quantity}
            max={Math.max(item.quantity, Math.min(MAX_QUANTITY, product.stock))}
            onChange={(quantity) => {
              setQuantity(product.id, quantity)
            }}
          />
          <span className="font-medium tabular-nums">{formatPrice(item.lineTotal)}</span>
        </div>
      </div>
    </motion.li>
  )
}
