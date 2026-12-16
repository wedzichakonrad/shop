import { canCustomerCancel } from '@lumora/shared'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Skeleton'
import { useCancelOrder, useOrder } from '@/features/orders/api'
import { OrderDetails } from '@/features/orders/components/OrderDetails'
import { isApiError } from '@/lib/api'

import { NotFoundPage } from './NotFoundPage'

function CancelOrder({ orderId }: { orderId: number }) {
  const cancel = useCancelOrder(orderId)
  const [confirming, setConfirming] = useState(false)

  return (
    <section className="space-y-3 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
      <h2 className="font-display text-xl">Zmiana planów?</h2>
      <p className="text-sm text-muted">
        Możesz anulować zamówienie, dopóki nie trafi do realizacji.
      </p>
      <Alert>{cancel.error?.message}</Alert>
      {confirming ? (
        <div className="flex gap-2">
          <Button
            className="flex-1 bg-red-600 hover:bg-red-700"
            disabled={cancel.isPending}
            onClick={() => {
              cancel.mutate()
            }}
          >
            Tak, anuluj
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setConfirming(false)
            }}
          >
            Nie
          </Button>
        </div>
      ) : (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => {
            setConfirming(true)
          }}
        >
          Anuluj zamówienie
        </Button>
      )}
    </section>
  )
}

export function OrderPage() {
  const id = Number(useParams().id)
  const { data: order, isPending, error } = useOrder(id)
  const location = useLocation()
  const navigate = useNavigate()
  // Read the "just placed" flag once, then drop it from history so a reload or
  // a later visit does not thank the customer again.
  const [justPlaced] = useState(
    () => (location.state as { justPlaced?: boolean } | null)?.justPlaced === true,
  )
  useEffect(() => {
    if (location.state) void navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  if (isPending) return <PageLoader />
  if (isApiError(error, 404) || !order) return <NotFoundPage />

  return (
    <div className="container-page">
      <nav aria-label="Okruszki" className="mb-8 text-sm text-muted">
        <Link to="/konto" className="hover:text-ink">
          Konto
        </Link>
        <span className="mx-2">/</span>
        {order.number}
      </nav>

      {justPlaced && order.status !== 'cancelled' && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-8 flex items-center gap-4 rounded-3xl bg-accent p-6 text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-10 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <motion.path
              d="m5 12.5 4.5 4.5L19 7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            />
          </svg>
          <div>
            <p className="font-display text-2xl">Dziękujemy za zamówienie!</p>
            <p className="text-white/80">
              Status zamówienia sprawdzisz w każdej chwili na tej stronie.
            </p>
          </div>
        </motion.div>
      )}

      <OrderDetails
        order={order}
        actions={canCustomerCancel(order.status) ? <CancelOrder orderId={order.id} /> : undefined}
      />
    </div>
  )
}
