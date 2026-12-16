import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { Button, type ButtonProps } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'

import { useCartStore } from '../store'

interface AddToCartButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  productId: string
  productName: string
  quantity?: number
  openCartOnAdd?: boolean
}

const FEEDBACK_MS = 1400

export function AddToCartButton({
  productId,
  productName,
  quantity = 1,
  openCartOnAdd = false,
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
    addItem(productId, quantity)
    setJustAdded(true)
    if (openCartOnAdd) openCart()
  }

  return (
    <Button aria-label={`Dodaj ${productName} do koszyka`} onClick={handleClick} {...buttonProps}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={justAdded ? 'added' : 'idle'}
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="inline-flex items-center gap-2"
        >
          {buttonProps.disabled ? (
            'Wyprzedane'
          ) : (
            <>
              <Icon name={justAdded ? 'check' : 'plus'} className="size-4" />
              {justAdded ? 'Dodano' : 'Do koszyka'}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}
