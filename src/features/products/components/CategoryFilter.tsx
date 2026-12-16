import { motion } from 'motion/react'

import { cn } from '@/lib/cn'

import { CATEGORY_LABELS } from '../data'
import { CATEGORIES, type Category } from '../types'

type Value = Category | 'all'

interface CategoryFilterProps {
  value: Value
  onChange: (value: Value) => void
}

const options: readonly { value: Value; label: string }[] = [
  { value: 'all', label: 'Wszystko' },
  ...CATEGORIES.map((category) => ({ value: category, label: CATEGORY_LABELS[category] })),
]

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <div role="radiogroup" aria-label="Kategoria" className="flex flex-wrap gap-2">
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
              'relative cursor-pointer rounded-full px-4 py-2 text-sm transition-colors',
              isActive ? 'text-canvas' : 'text-ink hover:bg-ink/5',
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
          </button>
        )
      })}
    </div>
  )
}
