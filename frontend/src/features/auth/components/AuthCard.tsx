import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { Shape } from '@/features/products/components/ProductVisual'
import { cn } from '@/lib/cn'

interface AuthCardProps {
  mode: 'login' | 'register'
  /** Preserved when switching between the login and register tabs. */
  next: string | null
  title: string
  subtitle: ReactNode
  children: ReactNode
}

export function AuthCard({ mode, next, title, subtitle, children }: AuthCardProps) {
  const query = next ? `?next=${encodeURIComponent(next)}` : ''
  const tabs = [
    { mode: 'login', to: `/logowanie${query}`, label: 'Logowanie' },
    { mode: 'register', to: `/rejestracja${query}`, label: 'Nowe konto' },
  ] as const

  return (
    <div className="container-page grid items-center gap-5 pt-4 sm:gap-10 sm:pt-6 lg:grid-cols-2 lg:gap-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        // Below `lg` the panel shrinks to a short banner above the form.
        className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-ink p-6 text-canvas max-lg:h-36 max-lg:justify-end lg:min-h-[32rem] lg:p-8"
      >
        <p className="label-mono text-[#f0a582] max-lg:hidden">Twoje konto Lumora</p>
        <motion.div
          aria-hidden="true"
          className="@container absolute top-[8%] -right-[18%] flex w-[80%] justify-center max-lg:top-[-30%] max-lg:-right-[6%] max-lg:w-[40%] max-sm:top-[-16%] max-sm:-right-[12%] max-sm:w-[50%]"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        >
          <Shape
            shape="ring"
            palette={['#f8d2bd', '#e39470', '#9a4a30']}
            pendant={false}
            glow={false}
          />
        </motion.div>
        <p className="relative max-w-[13rem] text-2xl leading-[1.1] font-semibold tracking-tight lg:max-w-xs lg:headline lg:text-4xl lg:leading-[1.05]">
          <span className="lg:hidden">Historia zamówień i szybsze zakupy.</span>
          <span className="max-lg:hidden">
            Historia zamówień, ulubione i szybsze zakupy w jednym miejscu.
          </span>
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-md lg:py-8"
      >
        <nav
          aria-label="Konto"
          className="grid grid-cols-2 rounded-full bg-surface p-1 ring-1 ring-line"
        >
          {tabs.map((tab) => (
            <Link
              key={tab.mode}
              to={tab.to}
              replace
              aria-current={tab.mode === mode ? 'page' : undefined}
              className={cn(
                'relative rounded-full py-3 text-center font-medium sm:py-2.5 sm:text-sm',
                tab.mode !== mode && 'text-muted hover:text-ink',
              )}
            >
              {tab.mode === mode && (
                <motion.span
                  layoutId="auth-tab"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className={cn('relative', tab.mode === mode && 'text-canvas')}>
                {tab.label}
              </span>
            </Link>
          ))}
        </nav>
        <h1 className="mt-7 headline text-[2.75rem] tracking-[-0.06em] sm:mt-10 sm:text-6xl">
          {title}
        </h1>
        <p className="mt-2 text-muted max-sm:text-lg sm:mt-3">{subtitle}</p>
        <div className="mt-6 sm:mt-8">{children}</div>
      </motion.div>
    </div>
  )
}
