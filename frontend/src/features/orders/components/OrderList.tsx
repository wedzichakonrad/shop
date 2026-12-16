import type { OrderSummary } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { formatDate, formatPrice, pluralize } from '@/lib/format'

import { OrderStatusBadge } from './OrderStatusBadge'

interface OrderListProps {
  orders: readonly OrderSummary[]
  linkTo: (order: OrderSummary) => string
  showCustomer?: boolean
}

export function OrderList({ orders, linkTo, showCustomer = false }: OrderListProps) {
  return (
    <ul className="space-y-3">
      <AnimatePresence initial={false} mode="popLayout">
        {orders.map((order, index) => (
          <motion.li
            key={order.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 10) * 0.04 } }}
            exit={{ opacity: 0, scale: 0.97 }}
          >
            <Link
              to={linkTo(order)}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 rounded-3xl bg-surface p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-ink/20 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_11rem_7rem_1.25rem] sm:p-6"
            >
              <div>
                <p className="font-display text-lg">{order.number}</p>
                <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
              </div>
              {showCustomer ? (
                <div className="max-sm:hidden">
                  <p className="truncate">{order.customer.name}</p>
                  <p className="truncate text-sm text-muted">{order.customer.email}</p>
                </div>
              ) : (
                <p className="text-muted max-sm:hidden">
                  {order.itemCount}{' '}
                  {pluralize(order.itemCount, ['produkt', 'produkty', 'produktów'])}
                </p>
              )}
              <OrderStatusBadge
                status={order.status}
                className="justify-self-start max-sm:col-start-2 max-sm:row-start-1 max-sm:justify-self-end"
              />
              <p className="text-right font-medium tabular-nums max-sm:hidden">
                {formatPrice(order.total)}
              </p>
              <Icon
                name="arrow"
                className="size-5 text-muted transition-transform group-hover:translate-x-1 max-sm:hidden"
              />
            </Link>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
