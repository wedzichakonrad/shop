import { Icon } from '@/components/ui/Icon'

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted">
      <Icon name="star" className="size-4 fill-accent stroke-accent" />
      <span>
        <span className="sr-only">Ocena </span>
        {value.toFixed(1)}
      </span>
    </span>
  )
}
