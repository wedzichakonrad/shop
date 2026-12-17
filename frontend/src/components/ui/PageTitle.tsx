import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

interface PageTitleProps {
  children: ReactNode
  /** Superscript count, e.g. Kolekcja⁽⁹⁾. */
  count?: number
  eyebrow?: ReactNode
  aside?: ReactNode
  asideClassName?: string
  className?: string
}

/** Oversized page heading from the design, with optional mono eyebrow and right-hand text. */
export function PageTitle({
  children,
  count,
  eyebrow,
  aside,
  asideClassName,
  className,
}: PageTitleProps) {
  return (
    <header
      className={cn(
        'flex flex-wrap items-end justify-between gap-x-10 gap-y-4 sm:gap-y-6',
        className,
      )}
    >
      <div>
        {eyebrow && <p className="mb-2 label-mono text-muted sm:mb-4">{eyebrow}</p>}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="headline text-[clamp(3.5rem,9vw,8rem)] tracking-[-0.06em]"
        >
          {children}
          {count !== undefined && (
            <sup className="ml-1.5 align-[1.6em] font-mono text-[max(0.16em,0.875rem)] font-normal tracking-normal text-accent sm:ml-2 sm:align-[1.8em]">
              ({count})
            </sup>
          )}
        </motion.h1>
      </div>
      {aside && (
        <div className={cn('max-w-xs pb-2 leading-snug text-muted', asideClassName)}>{aside}</div>
      )}
    </header>
  )
}
