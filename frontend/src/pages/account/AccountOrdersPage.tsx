import { Link } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { useMyOrders } from '@/features/orders/api'
import { CustomerOrderCard } from '@/features/orders/components/CustomerOrderCard'
import { useProducts } from '@/features/products/api'

export function AccountOrdersPage() {
  const orders = useMyOrders()
  const { data: products = [] } = useProducts()

  return (
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading" className="mb-5 headline text-4xl max-sm:sr-only">
        Zamówienia
      </h2>
      {orders.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : orders.data?.length ? (
        <ul className="space-y-4">
          {orders.data.map((order) => (
            <li key={order.id}>
              <CustomerOrderCard
                order={order}
                preview={products.find((product) => product.id === order.preview?.productId)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[1.75rem] border border-dashed border-line px-6 py-16 text-center">
          <p className="headline text-3xl">Nie masz jeszcze zamówień</p>
          <p className="mt-2 text-muted">Pierwsze zamówienie pojawi się tutaj razem ze statusem.</p>
        </div>
      )}
      <Link
        to="/sklep"
        className="group mt-6 inline-flex items-center gap-2 font-medium max-sm:hidden"
      >
        Wróć do sklepu
        <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </section>
  )
}
