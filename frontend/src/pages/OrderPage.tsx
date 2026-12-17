import { canCustomerCancel, canPayOnline, PAYMENT_METHOD_LABELS } from '@lumora/shared'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Skeleton'
import { useMe } from '@/features/auth/api'
import { useCancelOrder, useOrder, usePayOrder } from '@/features/orders/api'
import { OrderDetails } from '@/features/orders/components/OrderDetails'
import { isApiError } from '@/lib/api'
import { formatPrice } from '@/lib/format'

import { NotFoundPage } from './NotFoundPage'

const panelShape = 'space-y-3 rounded-[1.75rem] p-6 ring-1 sm:p-8'
const panel = `${panelShape} bg-surface ring-line`

interface OrderActionProps {
  orderId: number
  token: string | null
}

function PayOrder({
  orderId,
  token,
  total,
  method,
}: OrderActionProps & { total: number; method: string }) {
  const pay = usePayOrder(orderId, token)

  return (
    <section className={`${panelShape} bg-ink text-canvas ring-ink`}>
      <p className="label-mono text-canvas/50">Do zapłaty</p>
      <p className="font-mono text-3xl">{formatPrice(total)}</p>
      <p className="text-sm text-canvas/60">Metoda: {method}</p>
      <Alert>{pay.error?.message}</Alert>
      <Button
        variant="accent"
        size="lg"
        className="w-full"
        disabled={pay.isPending}
        onClick={() => {
          pay.mutate()
        }}
      >
        {pay.isPending ? 'Przetwarzanie…' : 'Opłać teraz'}
      </Button>
      <p className="text-xs text-canvas/50">Płatność demonstracyjna: nic nie zostanie pobrane.</p>
    </section>
  )
}

function CancelOrder({ orderId, token }: OrderActionProps) {
  const cancel = useCancelOrder(orderId, token)
  const [confirming, setConfirming] = useState(false)

  return (
    <section className={panel}>
      <h2 className="headline text-2xl">Zmiana planów?</h2>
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

/** Order details for customers (/konto/zamowienia/:id) and guests with a link token (/zamowienie/:id). */
export function OrderPage() {
  const id = Number(useParams().id)
  const [params] = useSearchParams()
  const token = params.get('token')
  const { data: user } = useMe()
  const { data: order, isPending, error } = useOrder(id, token)
  const location = useLocation()
  const navigate = useNavigate()
  // Read the "just placed" flag once, then drop it from history so a reload or
  // a later visit does not thank the customer again.
  const [justPlaced] = useState(
    () => (location.state as { justPlaced?: boolean } | null)?.justPlaced === true,
  )
  useEffect(() => {
    if (location.state) {
      void navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    }
  }, [location.pathname, location.search, location.state, navigate])

  if (isPending) return <PageLoader />
  if (isApiError(error, 404) || !order) return <NotFoundPage />

  const isGuestOrder = order.customer.id === null

  return (
    <div className="container-page">
      <nav aria-label="Okruszki" className="mb-8 label-mono text-muted">
        {user ? (
          <Link to="/konto" className="underline underline-offset-4 hover:text-ink">
            Konto
          </Link>
        ) : (
          <Link to="/sklep" className="underline underline-offset-4 hover:text-ink">
            Sklep
          </Link>
        )}
        <span className="mx-2">/</span>
        <span className="text-ink">{order.number}</span>
      </nav>

      {justPlaced && order.status !== 'cancelled' && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-8 flex flex-wrap items-center gap-4 rounded-[1.75rem] bg-accent p-6 text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-10 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden="true"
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
          <div className="flex-1">
            <p className="headline text-3xl">Dziękujemy za zamówienie!</p>
            <p className="mt-1 text-white/85">
              {isGuestOrder
                ? 'Zachowaj adres tej strony: to Twój dostęp do zamówienia bez konta.'
                : 'Status zamówienia sprawdzisz w każdej chwili na tej stronie.'}
            </p>
          </div>
          {isGuestOrder && !user && (
            <Link
              to="/rejestracja"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink"
            >
              Załóż konto
            </Link>
          )}
        </motion.div>
      )}

      <OrderDetails
        order={order}
        actions={
          <>
            {canPayOnline(order) && (
              <PayOrder
                orderId={order.id}
                token={token}
                total={order.total}
                method={PAYMENT_METHOD_LABELS[order.paymentMethod]}
              />
            )}
            {canCustomerCancel(order.status) && <CancelOrder orderId={order.id} token={token} />}
          </>
        }
      />
    </div>
  )
}
