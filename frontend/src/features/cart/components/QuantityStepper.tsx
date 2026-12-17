import { MAX_QUANTITY } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  label: string
  min?: number
  max?: number
  size?: 'md' | 'lg'
}

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 0,
  max = MAX_QUANTITY,
  size = 'md',
}: QuantityStepperProps) {
  const button = cn(
    'grid cursor-pointer place-items-center rounded-full hover:bg-ink/5 disabled:opacity-30',
    size === 'lg' ? 'size-12' : 'size-8',
  )
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex shrink-0 items-center rounded-full bg-surface ring-1 ring-line',
        size === 'lg' && 'h-14 px-1',
      )}
    >
      <button
        type="button"
        aria-label="Zmniejsz ilość"
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1)
        }}
        className={button}
      >
        <Icon name="minus" className="size-4" />
      </button>
      <span
        className="relative grid w-7 place-items-center overflow-hidden font-mono text-sm"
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
        className={button}
      >
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  )
}
