import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from '@lumora/shared'
import { motion } from 'motion/react'
import { useSearchParams } from 'react-router'

import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAdminOrders, useAdminStats } from '@/features/orders/api'
import { OrderList } from '@/features/orders/components/OrderList'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'

const isStatus = (value: string | null): value is OrderStatus =>
  ORDER_STATUSES.some((status) => status === value)

function Stats() {
  const { data: stats } = useAdminStats()
  if (!stats) return <Skeleton className="h-32" />

  const open =
    stats.ordersByStatus.pending + stats.ordersByStatus.paid + stats.ordersByStatus.processing
  const tiles = [
    { label: 'Przychód', value: stats.revenue, format: formatPrice, accent: true },
    { label: 'Do obsłużenia', value: open },
    { label: 'Klienci', value: stats.customers },
    { label: 'Wiadomości', value: stats.messages },
  ]

  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {tiles.map((tile, index) => (
        <motion.div
          key={tile.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'rounded-3xl p-6 ring-1',
            tile.accent ? 'bg-ink text-canvas ring-ink' : 'bg-surface ring-line',
          )}
        >
          <dt className={cn('text-sm', tile.accent ? 'text-canvas/60' : 'text-muted')}>
            {tile.label}
          </dt>
          <dd className="mt-2 font-display text-3xl tabular-nums sm:text-4xl">
            <AnimatedNumber value={tile.value} format={tile.format} />
          </dd>
        </motion.div>
      ))}
    </dl>
  )
}

export function AdminOrdersPage() {
  const [params, setParams] = useSearchParams()
  const rawStatus = params.get('status')
  const status = isStatus(rawStatus) ? rawStatus : undefined
  const { data: orders, isPending } = useAdminOrders(status)
  const { data: stats } = useAdminStats()

  const filters: { value: OrderStatus | undefined; label: string; count?: number }[] = [
    { value: undefined, label: 'Wszystkie' },
    ...ORDER_STATUSES.map((value) => ({
      value,
      label: ORDER_STATUS_LABELS[value],
      count: stats?.ordersByStatus[value],
    })),
  ]

  return (
    <div className="space-y-10">
      <Stats />

      <section aria-labelledby="admin-orders-heading">
        <h2 id="admin-orders-heading" className="sr-only">
          Zamówienia
        </h2>
        <div
          role="radiogroup"
          aria-label="Filtruj po statusie"
          className="mb-6 flex flex-wrap gap-2"
        >
          {filters.map((filter) => {
            const isActive = filter.value === status
            return (
              <button
                key={filter.label}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => {
                  setParams(filter.value ? { status: filter.value } : {}, { replace: true })
                }}
                className={cn(
                  'relative cursor-pointer rounded-full px-4 py-2 text-sm transition-colors',
                  isActive ? 'text-canvas' : 'hover:bg-ink/5',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="status-filter"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">
                  {filter.label}
                  {filter.count !== undefined && (
                    <span className="ml-1.5 tabular-nums opacity-50">{filter.count}</span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        {isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : orders?.length ? (
          <OrderList
            orders={orders}
            showCustomer
            linkTo={(order) => `/panel/zamowienia/${order.id}`}
          />
        ) : (
          <p className="rounded-3xl border border-dashed border-line py-16 text-center text-muted">
            Brak zamówień{status ? ` o statusie „${ORDER_STATUS_LABELS[status]}”` : ''}.
          </p>
        )}
      </section>
    </div>
  )
}
