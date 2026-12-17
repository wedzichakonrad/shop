import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge about our custom theme colors and utilities, so that e.g. passing
// `bg-field` to a component overrides its default `bg-surface` instead of fighting it.
const merge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'canvas',
        'surface',
        'field',
        'ink',
        'muted',
        'line',
        'accent',
        'accent-soft',
        'clay',
        'honey',
        'mist',
        'sage',
      ],
    },
  },
})

export const cn = (...inputs: ClassValue[]) => merge(clsx(inputs))
