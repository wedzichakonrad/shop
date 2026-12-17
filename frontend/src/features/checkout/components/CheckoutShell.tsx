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
        className="pt-4 pb-6 sm:pt-10 sm:pb-8"
        asideClassName="max-sm:w-full max-sm:max-w-none max-sm:pb-0"
        count={count}
        aside={
          <nav aria-label="Kroki zamówienia" className="flex flex-col">
            {/* Phones: "Krok 1 / 3" sits in the title row, the steps shrink to progress bars. */}
            <p aria-hidden="true" className="-mt-12 mb-7 self-end label-mono text-muted sm:hidden">
              Krok {step + 1} / {CHECKOUT_STEPS.length}
            </p>
            <ol className="flex gap-2 max-sm:gap-1.5">
              {CHECKOUT_STEPS.map((entry, index) => {
                const label = `${String(index + 1).padStart(2, '0')} ${entry.label}`
                const className = cn(
                  'block rounded-full px-3.5 py-2 label-mono text-[10px] ring-1 whitespace-nowrap max-sm:h-1.5 max-sm:p-0 max-sm:ring-0',
                  index === step
                    ? 'bg-ink text-canvas ring-ink'
                    : index < step
                      ? 'text-ink ring-line hover:ring-ink/40 max-sm:bg-ink'
                      : 'text-muted ring-line max-sm:bg-line',
                )
                const text = <span className="max-sm:sr-only">{label}</span>
                return (
                  <li key={entry.path} className="max-sm:flex-1">
                    {index < step ? (
                      <Link to={entry.path} className={className}>
                        {text}
                      </Link>
                    ) : (
                      <span
                        className={className}
                        aria-current={index === step ? 'step' : undefined}
                      >
                        {text}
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
