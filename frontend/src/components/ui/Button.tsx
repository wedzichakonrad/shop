import { type HTMLMotionProps, motion } from 'motion/react'

import { cn } from '@/lib/cn'

type Variant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg' | 'icon'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-canvas hover:bg-ink/90',
  accent: 'bg-accent text-white hover:bg-accent/90',
  secondary: 'bg-surface text-ink ring-1 ring-line hover:ring-ink/30',
  outline: 'text-ink ring-1 ring-ink/80 hover:bg-ink hover:text-canvas',
  ghost: 'text-ink hover:bg-ink/5',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-14 px-8 text-base',
  icon: 'size-10',
}

export interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: Variant
  size?: Size
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:pointer-events-none disabled:opacity-40',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
