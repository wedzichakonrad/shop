import { MAX_QUANTITY } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'

import { Icon } from '@/components/ui/Icon'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  label: string
  min?: number
  max?: number
}

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 0,
  max = MAX_QUANTITY,
}: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full ring-1 ring-line"
    >
      <button
        type="button"
        aria-label="Zmniejsz ilość"
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1)
        }}
        className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-ink/5 disabled:opacity-30"
      >
        <Icon name="minus" className="size-4" />
      </button>
      <span
        className="relative grid w-7 place-items-center overflow-hidden tabular-nums"
        aria-live="polite"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        aria-label="Zwiększ ilość"
        disabled={value >= max}
        onClick={() => {
          onChange(value + 1)
        }}
        className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-ink/5 disabled:opacity-30"
      >
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  )
}
