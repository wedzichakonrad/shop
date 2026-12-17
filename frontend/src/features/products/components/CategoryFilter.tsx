import { CATEGORIES, type Category, CATEGORY_LABELS } from '@lumora/shared'
import { motion } from 'motion/react'

import { cn } from '@/lib/cn'

type Value = Category | 'all'

interface CategoryFilterProps {
  value: Value
  onChange: (value: Value) => void
  counts?: Partial<Record<Value, number>>
}

const options: readonly { value: Value; label: string }[] = [
  { value: 'all', label: 'Wszystko' },
  ...CATEGORIES.map((category) => ({ value: category, label: CATEGORY_LABELS[category] })),
]

export function CategoryFilter({ value, onChange, counts }: CategoryFilterProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Kategoria"
      className="-mx-1 flex [scrollbar-width:none] gap-2 overflow-x-auto px-1 sm:flex-wrap"
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => {
              onChange(option.value)
            }}
            className={cn(
              'relative flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors',
              isActive ? 'text-canvas' : 'bg-surface text-ink ring-1 ring-line hover:ring-ink/30',
            )}
          >
            {isActive && (
              <motion.span
                layoutId="category-pill"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{option.label}</span>
            {counts?.[option.value] !== undefined && (
              <span aria-hidden="true" className="relative font-mono text-[10px] opacity-60">
                {counts[option.value]}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
