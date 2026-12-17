import { cn } from '@/lib/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('headline tracking-[-0.06em]', className)}>
      lumora<span className="text-accent">.</span>
    </span>
  )
}
