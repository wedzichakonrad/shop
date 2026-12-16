import { ORDER_STATUS_LABELS, ORDER_TRANSITIONS, type OrderStatus } from '@lumora/shared'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { PageLoader } from '@/components/ui/Skeleton'
import { useAdminOrder, useUpdateOrderStatus } from '@/features/orders/api'
import { OrderDetails } from '@/features/orders/components/OrderDetails'
import { isApiError } from '@/lib/api'

import { NotFoundPage } from '../NotFoundPage'

const ACTION_LABELS: Record<OrderStatus, string> = {
  pending: 'Przywróć',
  paid: 'Oznacz jako opłacone',
  processing: 'Rozpocznij realizację',
  shipped: 'Oznacz jako wysłane',
  delivered: 'Potwierdź dostarczenie',
  cancelled: 'Anuluj zamówienie',
}

function StatusControls({ orderId, status }: { orderId: number; status: OrderStatus }) {
  const update = useUpdateOrderStatus(orderId)
  const [note, setNote] = useState('')
  const next = ORDER_TRANSITIONS[status]

  if (next.length === 0) {
    return (
      <section className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
        <h2 className="font-display text-xl">Status</h2>
        <p className="mt-2 text-muted">
          Zamówienie jest zakończone ({ORDER_STATUS_LABELS[status].toLowerCase()}).
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
      <h2 className="font-display text-xl">Zmień status</h2>
      <Alert>{update.error?.message}</Alert>
      <TextField
        label="Notatka (opcjonalnie)"
        placeholder="np. numer przesyłki"
        value={note}
        maxLength={300}
        onChange={(event) => {
          setNote(event.target.value)
        }}
      />
      <div className="flex flex-col gap-2">
        {next.map((target) => (
          <Button
            key={target}
            variant={target === 'cancelled' ? 'secondary' : 'primary'}
            disabled={update.isPending}
            className={target === 'cancelled' ? 'text-red-700' : undefined}
            onClick={() => {
              update.mutate(
                { status: target, ...(note.trim() && { note: note.trim() }) },
                {
                  onSuccess: () => {
                    setNote('')
                  },
                },
              )
            }}
          >
            {ACTION_LABELS[target]}
          </Button>
        ))}
      </div>
    </section>
  )
}

export function AdminOrderPage() {
  const id = Number(useParams().id)
  const { data: order, isPending, error } = useAdminOrder(id)

  if (isPending) return <PageLoader />
  if (isApiError(error, 404) || !order) return <NotFoundPage />

  return (
    <>
      <nav aria-label="Okruszki" className="mb-8 text-sm text-muted">
        <Link to="/panel" className="hover:text-ink">
          Zamówienia
        </Link>
        <span className="mx-2">/</span>
        {order.number}
      </nav>
      <OrderDetails
        order={order}
        showCustomer
        actions={<StatusControls orderId={order.id} status={order.status} />}
      />
    </>
  )
}
