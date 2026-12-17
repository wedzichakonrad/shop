import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { PageTitle } from '@/components/ui/PageTitle'
import { cn } from '@/lib/cn'

const CHECKOUT_STEPS = [
  { path: '/koszyk', label: 'Koszyk' },
  { path: '/koszyk/dane', label: 'Dane' },
  { path: '/koszyk/platnosc', label: 'Płatność' },
] as const

interface CheckoutShellProps {
  step: 0 | 1 | 2
  title: string
  count?: number
  /** Main column; the summary card goes in `aside`. */
  children: ReactNode
  aside?: ReactNode
}

export function CheckoutShell({ step, title, count, children, aside }: CheckoutShellProps) {
  return (
    <div className="container-page">
      <PageTitle
        className="pt-10 pb-8"
        count={count}
        aside={
          <nav aria-label="Kroki zamówienia">
            <ol className="flex gap-2">
              {CHECKOUT_STEPS.map((entry, index) => {
                const label = `${String(index + 1).padStart(2, '0')} ${entry.label}`
                const className = cn(
                  'block rounded-full px-3.5 py-2 label-mono text-[10px] ring-1 whitespace-nowrap',
                  index === step
                    ? 'bg-ink text-canvas ring-ink'
                    : index < step
                      ? 'text-ink ring-line hover:ring-ink/40'
                      : 'text-muted ring-line',
                )
                return (
                  <li key={entry.path}>
                    {index < step ? (
                      <Link to={entry.path} className={className}>
                        {label}
                      </Link>
                    ) : (
                      <span
                        className={className}
                        aria-current={index === step ? 'step' : undefined}
                      >
                        {label}
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
        }
      >
        {title}
      </PageTitle>
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-6 xl:grid-cols-[1fr_26rem]">
        <div className="min-w-0">{children}</div>
        {aside}
      </div>
    </div>
  )
}
