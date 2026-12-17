import { ORDER_STATUS_LABELS, type OrderDetail, PAYMENT_METHOD_LABELS } from '@lumora/shared'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { useProducts } from '@/features/products/api'
import { ProductVisual } from '@/features/products/components/ProductVisual'
import { formatDateTime, formatPrice } from '@/lib/format'

import { OrderProgress } from './OrderProgress'
import { OrderStatusBadge } from './OrderStatusBadge'

const card = 'rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8'

interface OrderDetailsProps {
  order: OrderDetail
  /** Extra panel rendered in the sidebar, e.g. payment, cancel button or status controls. */
  actions?: ReactNode
  showCustomer?: boolean
}

export function OrderDetails({ order, actions, showCustomer = false }: OrderDetailsProps) {
  const { data: products = [] } = useProducts()

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono text-muted">Zamówienie z {formatDateTime(order.createdAt)}</p>
          <h1 className="mt-2 font-mono text-4xl tracking-tight sm:text-5xl">{order.number}</h1>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm" />
      </header>

      <section className={card} aria-label="Postęp">
        <OrderProgress status={order.status} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <section className={card}>
            <h2 className="headline text-3xl">Produkty</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((item) => {
                const product = products.find((candidate) => candidate.id === item.productId)
                const color = product?.colors.find((candidate) => candidate.id === item.colorId)
                return (
                  <li
                    key={`${item.productId}:${item.colorId ?? ''}`}
                    className="flex items-center gap-4 py-3"
                  >
                    {product && (
                      <ProductVisual
                        product={product}
                        palette={color?.palette}
                        decorative
                        className="size-14 shrink-0 rounded-xl"
                      />
                    )}
                    <span className="flex-1">
                      <span className="font-medium">{item.productName}</span>{' '}
                      <span className="text-muted">× {item.quantity}</span>
                      {item.colorName && (
                        <span className="block label-mono text-[10px] text-muted">
                          {item.colorName}
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-sm">{formatPrice(item.lineTotal)}</span>
                  </li>
                )
              })}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Produkty</dt>
                <dd className="font-mono">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-accent">
                  <dt>Rabat {order.discountCode && `(${order.discountCode})`}</dt>
                  <dd className="font-mono">−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <dt>Dostawa</dt>
                <dd className="font-mono">
                  {order.shippingCost === 0 ? 'Gratis' : formatPrice(order.shippingCost)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between pt-2 text-base">
                <dt className="font-semibold">Razem</dt>
                <dd className="font-mono text-xl">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className={card}>
            <h2 className="headline text-3xl">Historia</h2>
            <ol className="mt-6 space-y-5 border-l border-line pl-6">
              {order.events.toReversed().map((event, index) => (
                <motion.li
                  key={`${event.status}-${event.createdAt}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="relative"
                >
                  <span className="absolute top-1.5 -left-[1.85rem] size-2.5 rounded-full bg-accent ring-4 ring-surface" />
                  <p className="font-medium">{ORDER_STATUS_LABELS[event.status]}</p>
                  <p className="text-sm text-muted">
                    {formatDateTime(event.createdAt)}
                    {event.note && ` · ${event.note}`}
                  </p>
                </motion.li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6">
          {actions}
          {showCustomer && (
            <section className={card}>
              <h2 className="headline text-2xl">Klient</h2>
              <p className="mt-3">
                {order.customer.name}
                {order.customer.id === null && (
                  <span className="ml-2 rounded-full bg-field px-2 py-0.5 label-mono text-[10px] text-muted">
                    Gość
                  </span>
                )}
              </p>
              <a
                href={`mailto:${order.customer.email}`}
                className="text-sm text-accent hover:underline"
              >
                {order.customer.email}
              </a>
            </section>
          )}
          <section className={card}>
            <h2 className="headline text-2xl">Dostawa</h2>
            <address className="mt-3 leading-relaxed not-italic">
              {order.shipping.fullName}
              <br />
              {order.shipping.street}
              <br />
              {order.shipping.postalCode} {order.shipping.city}
              <br />
              <span className="text-muted">tel. {order.shipping.phone}</span>
            </address>
            <h2 className="mt-6 headline text-2xl">Płatność</h2>
            <p className="mt-2">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
            {order.note && (
              <>
                <h2 className="mt-6 headline text-2xl">Uwagi</h2>
                <p className="mt-2 text-muted">{order.note}</p>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
