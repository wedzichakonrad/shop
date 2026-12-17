import { motion } from 'motion/react'
import { type ReactNode, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/cn'

interface StickyBottomBarProps {
  children: ReactNode
  tone?: 'light' | 'dark'
  className?: string
}

/**
 * Bar pinned to the bottom of phone screens (product actions, checkout total).
 * It pads the page by its own height, so it never hides the end of the footer.
 */
export function StickyBottomBar({ children, tone = 'light', className }: StickyBottomBarProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = ref.current
    if (!bar) return
    const { paddingBottom } = document.body.style
    const observer = new ResizeObserver(([entry]) => {
      if (entry) document.body.style.paddingBottom = `${entry.borderBoxSize[0]?.blockSize ?? 0}px`
    })
    observer.observe(bar)
    return () => {
      observer.disconnect()
      document.body.style.paddingBottom = paddingBottom
    }
  }, [])

  return createPortal(
    <motion.div
      ref={ref}
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      transition={{ delay: 0.25, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        tone === 'light'
          ? 'border-t border-line bg-surface/95 backdrop-blur-xl'
          : 'rounded-t-[1.75rem] bg-ink pt-5 text-canvas',
        className,
      )}
    >
      {children}
    </motion.div>,
    document.body,
  )
}
