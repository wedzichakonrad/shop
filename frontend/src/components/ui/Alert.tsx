import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

interface AlertProps {
  children: ReactNode
  tone?: 'error' | 'success' | 'info'
}

const tones = {
  error: 'bg-red-50 text-red-800 ring-red-200',
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  info: 'bg-accent-soft text-ink ring-accent/20',
}

/** Animated message banner. Renders nothing when `children` is empty. */
export function Alert({ children, tone = 'error' }: AlertProps) {
  return (
    <AnimatePresence initial={false}>
      {children ? (
        <motion.div
          role={tone === 'error' ? 'alert' : 'status'}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className={cn('rounded-2xl px-4 py-3 text-sm ring-1', tones[tone])}>{children}</div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
