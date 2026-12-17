import { canPayOnline, type OrderStatus, type OrderSummary, type Product } from '@lumora/shared'
import { Link } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { ProductVisual } from '@/features/products/components/ProductVisual'
import { cn } from '@/lib/cn'
import { formatDate, formatPrice, pluralize } from '@/lib/format'
import { useIsPhone } from '@/lib/useMediaQuery'

import { usePayOrder } from '../api'
import { OrderStatusBadge } from './OrderStatusBadge'

type StepState = 'done' | 'current' | 'todo'

/** Collapses the order lifecycle into the four steps a customer cares about. */
function steps(order: OrderSummary): { label: string; state: StepState; note?: string }[] {
  const rank: Record<Exclude<OrderStatus, 'cancelled'>, number> = {
    pending: 1,
    paid: 2,
    processing: 2,
    shipped: 3,
    delivered: 4,
  }
  const current = order.status === 'cancelled' ? 0 : rank[order.status]
  const state = (index: number): StepState =>
    index < current ? 'done' : index === current ? 'current' : 'todo'
  const shortDate = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' })
    .format(new Date(order.createdAt))
    .replace('.', '')

  return [
    { label: 'Złożone', state: 'done', note: shortDate },
    {
      label: 'Płatność',
      state: state(1),
      note: current === 1 ? (order.paymentMethod === 'cod' ? 'Przy odbiorze' : 'Teraz') : undefined,
    },
    { label: 'Wysłane', state: state(2), note: current === 2 ? 'W przygotowaniu' : undefined },
    { label: 'Dostarczone', state: current === 4 ? 'done' : state(3) },
  ]
}

const barStyles: Record<StepState, string> = {
  done: 'bg-ink',
  current: 'bg-accent',
  todo: 'bg-line',
}

export function CustomerOrderCard({
  order,
  preview,
}: {
  order: OrderSummary
  preview: Product | undefined
}) {
  const pay = usePayOrder(order.id)
  const href = `/konto/zamowienia/${order.id}`
  const color = preview?.colors.find((candidate) => candidate.id === order.preview?.colorId)
  const isPhone = useIsPhone()
  const payLabel = pay.isPending ? 'Płacę…' : 'Opłać teraz'

  const thumbnail = preview && (
    <ProductVisual
      product={preview}
      palette={color?.palette}
      decorative
      className="size-14 shrink-0 rounded-2xl"
    />
  )
  const title = (
    <div className="min-w-0 flex-1">
      <h3>
        <Link
          to={href}
          className="font-mono text-base font-medium hover:text-accent"
          aria-label={`Zamówienie ${order.number}`}
        >
          {order.number}
        </Link>
      </h3>
      <p className="text-sm text-muted">
        {formatDate(order.createdAt)} · {order.itemCount}{' '}
        {pluralize(order.itemCount, ['produkt', 'produkty', 'produktów'])}
      </p>
    </div>
  )

  if (isPhone) {
    return (
      <article className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-line">
        <div className="p-5">
          <div className="flex items-center gap-4">
            {thumbnail}
            {title}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <OrderStatusBadge status={order.status} />
            <span className="font-mono text-lg">{formatPrice(order.total)}</span>
          </div>
          {order.status === 'cancelled' ? (
            <p className="mt-4 text-sm text-muted">Zamówienie anulowane</p>
          ) : (
            <ol className="mt-4 grid grid-cols-4 gap-1.5">
              {steps(order).map((step) => (
                <li key={step.label}>
                  <span className={cn('block h-1 rounded-full', barStyles[step.state])} />
                  <p
                    className={cn(
                      'mt-2 truncate text-xs',
                      step.state === 'current' && 'font-semibold text-accent',
                      step.state === 'done' && 'font-semibold',
                      step.state === 'todo' && 'text-muted',
                    )}
                  >
                    {step.label}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
        {canPayOnline(order) && (
          <button
            type="button"
            disabled={pay.isPending}
            onClick={() => {
              pay.mutate()
            }}
            className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 bg-accent font-semibold text-white disabled:opacity-60"
          >
            {payLabel}
            <Icon name="arrow" className="size-4" />
          </button>
        )}
      </article>
    )
  }

  return (
    <article className="overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-line">
      <div className="flex flex-wrap items-start gap-4 p-6">
        {thumbnail}
        {title}
        <OrderStatusBadge status={order.status} />
        <div className="flex w-full items-center gap-4 pl-[4.5rem]">
          <span className="font-mono text-lg">{formatPrice(order.total)}</span>
          {canPayOnline(order) && (
            <Button
              variant="accent"
              size="sm"
              disabled={pay.isPending}
              onClick={() => {
                pay.mutate()
              }}
            >
              {payLabel}
            </Button>
          )}
          <Link to={href} className="ml-auto text-sm underline underline-offset-4">
            Szczegóły
          </Link>
        </div>
      </div>
      {order.status === 'cancelled' ? (
        <p className="border-t border-line px-6 py-4 text-sm text-muted">Zamówienie anulowane</p>
      ) : (
        <ol className="grid grid-cols-4 gap-3 border-t border-line p-6 py-5">
          {steps(order).map((step) => (
            <li key={step.label}>
              <span className={cn('block h-1 rounded-full', barStyles[step.state])} />
              <p
                className={cn(
                  'mt-3 text-sm',
                  step.state === 'current' && 'font-semibold text-accent',
                  step.state === 'done' && 'font-semibold',
                  step.state === 'todo' && 'text-muted',
                )}
              >
                {step.label}
              </p>
              {step.note && <p className="mt-0.5 label-mono text-[10px] text-muted">{step.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </article>
  )
}
