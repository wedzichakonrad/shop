import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-3xl bg-line/70', className)} />
  )
}

export function PageLoader({ label = 'Ładowanie…' }: { label?: string }) {
  return (
    <div role="status" className="container-page grid min-h-[50dvh] place-items-center">
      <span className="flex items-center gap-3 text-muted">
        <span className="size-5 animate-spin rounded-full border-2 border-line border-t-accent" />
        {label}
      </span>
    </div>
  )
}
