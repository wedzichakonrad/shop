import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { Button, type ButtonProps } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

import { useCartStore } from '../store'

interface AddToCartButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  productId: string
  colorId: string
  productName: string
  quantity?: number
  openCartOnAdd?: boolean
  /** Round "+" button used on product cards. */
  compact?: boolean
}

const FEEDBACK_MS = 1400

export function AddToCartButton({
  productId,
  colorId,
  productName,
  quantity = 1,
  openCartOnAdd = false,
  compact = false,
  className,
  ...buttonProps
}: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    if (!justAdded) return
    const timeout = setTimeout(() => {
      setJustAdded(false)
    }, FEEDBACK_MS)
    return () => {
      clearTimeout(timeout)
    }
  }, [justAdded])

  const handleClick = () => {
    addItem({ productId, colorId }, quantity)
    setJustAdded(true)
    if (openCartOnAdd) openCart()
  }

  const label = buttonProps.disabled ? 'Wyprzedane' : justAdded ? 'Dodano' : 'Dodaj do koszyka'

  return (
    <Button
      aria-label={`Dodaj ${productName} do koszyka`}
      onClick={handleClick}
      size={compact ? 'icon' : 'lg'}
      className={cn(compact && 'size-10 sm:size-11', className)}
      {...buttonProps}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="inline-flex items-center gap-2"
        >
          {compact ? <Icon name={justAdded ? 'check' : 'plus'} className="size-4" /> : label}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}
