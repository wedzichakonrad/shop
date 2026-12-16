import { motion } from 'motion/react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { useLogout, useMe } from '@/features/auth/api'
import { useMyOrders } from '@/features/orders/api'
import { OrderList } from '@/features/orders/components/OrderList'
import { formatDate } from '@/lib/format'

export function AccountPage() {
  const { data: user } = useMe()
  const orders = useMyOrders()
  const logout = useLogout()
  const navigate = useNavigate()

  if (!user) return null

  return (
    <div className="container-page">
      <header className="flex flex-wrap items-end justify-between gap-6 py-12">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted">
            Twoje konto
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-6xl tracking-tight sm:text-7xl"
          >
            Cześć, <span className="text-accent italic">{user.name}</span>
          </motion.h1>
        </div>
        <Button
          variant="secondary"
          disabled={logout.isPending}
          onClick={() => {
            logout.mutate(undefined, { onSuccess: () => void navigate('/') })
          }}
        >
          Wyloguj się
        </Button>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="orders-heading">
          <h2 id="orders-heading" className="mb-6 font-display text-3xl">
            Zamówienia
          </h2>
          {orders.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : orders.data?.length ? (
            <OrderList orders={orders.data} linkTo={(order) => `/konto/zamowienia/${order.id}`} />
          ) : (
            <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
              <p className="font-display text-2xl">Nie masz jeszcze zamówień</p>
              <Link
                to="/sklep"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-canvas"
              >
                Zacznij zakupy <Icon name="arrow" className="size-4" />
              </Link>
            </div>
          )}
        </section>

        <aside className="h-fit rounded-3xl bg-surface p-8 ring-1 ring-line">
          <div className="grid size-14 place-items-center rounded-full bg-accent-soft font-display text-2xl text-accent">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <dl className="mt-6 space-y-4">
            <div>
              <dt className="text-xs tracking-widest text-muted uppercase">Imię</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-widest text-muted uppercase">E-mail</dt>
              <dd className="break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-widest text-muted uppercase">Z nami od</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
