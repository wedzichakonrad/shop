import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

interface PageTitleProps {
  children: ReactNode
  /** Superscript count, e.g. Kolekcja⁽⁹⁾. */
  count?: number
  eyebrow?: ReactNode
  aside?: ReactNode
  className?: string
}

/** Oversized page heading from the design, with optional mono eyebrow and right-hand text. */
export function PageTitle({ children, count, eyebrow, aside, className }: PageTitleProps) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-10 gap-y-6', className)}>
      <div>
        {eyebrow && <p className="mb-4 label-mono text-muted">{eyebrow}</p>}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="headline text-[clamp(3.5rem,9vw,8rem)] tracking-[-0.06em]"
        >
          {children}
          {count !== undefined && (
            <sup className="ml-2 align-[1.8em] font-mono text-[0.16em] font-normal tracking-normal text-accent">
              ({count})
            </sup>
          )}
        </motion.h1>
      </div>
      {aside && <div className="max-w-xs pb-2 leading-snug text-muted">{aside}</div>}
    </header>
  )
}
