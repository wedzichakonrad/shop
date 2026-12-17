import type { SavedAddress } from '@lumora/shared'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAddresses, useDeleteAddress, useSaveAddress } from '@/features/account/api'
import { AddressForm } from '@/features/account/components/AddressForm'

type Editing = { mode: 'new' } | { mode: 'edit'; address: SavedAddress } | null

export function AccountAddressesPage() {
  const { data: addresses, isPending } = useAddresses()
  const remove = useDeleteAddress()
  const save = useSaveAddress()
  const [editing, setEditing] = useState<Editing>(null)

  return (
    <section aria-labelledby="addresses-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="addresses-heading" className="headline text-4xl">
          Adresy dostaw
        </h2>
        {editing === null && (
          <Button
            onClick={() => {
              setEditing({ mode: 'new' })
            }}
          >
            <Icon name="plus" className="size-4" />
            Dodaj adres
          </Button>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {editing && (
          <motion.div
            key={editing.mode === 'edit' ? editing.address.id : 'new'}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <AddressForm
              address={editing.mode === 'edit' ? editing.address : undefined}
              onDone={() => {
                setEditing(null)
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {isPending ? (
        <Skeleton className="h-40" />
      ) : addresses?.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((entry) => (
            <motion.li
              layout
              key={entry.id}
              className="flex flex-col rounded-[1.75rem] bg-surface p-6 ring-1 ring-line"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Icon name="pin" className="size-4 text-accent" />
                  {entry.label}
                </h3>
                {entry.isDefault && (
                  <span className="rounded-full bg-ink px-2.5 py-1 label-mono text-[10px] text-canvas">
                    Domyślny
                  </span>
                )}
              </div>
              <address className="mt-3 flex-1 text-sm leading-relaxed text-muted not-italic">
                {entry.address.fullName}
                <br />
                {entry.address.street}
                <br />
                {entry.address.postalCode} {entry.address.city}
                <br />
                tel. {entry.address.phone}
              </address>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <button
                  type="button"
                  className="cursor-pointer underline underline-offset-4"
                  aria-label={`Edytuj adres ${entry.label}`}
                  onClick={() => {
                    setEditing({ mode: 'edit', address: entry })
                  }}
                >
                  Edytuj
                </button>
                {!entry.isDefault && (
                  <button
                    type="button"
                    className="cursor-pointer underline underline-offset-4"
                    onClick={() => {
                      save.mutate({
                        id: entry.id,
                        input: { label: entry.label, address: entry.address, isDefault: true },
                      })
                    }}
                  >
                    Ustaw jako domyślny
                  </button>
                )}
                <button
                  type="button"
                  className="cursor-pointer text-red-700 underline underline-offset-4"
                  aria-label={`Usuń adres ${entry.label}`}
                  disabled={remove.isPending}
                  onClick={() => {
                    remove.mutate(entry.id)
                  }}
                >
                  Usuń
                </button>
              </div>
            </motion.li>
          ))}
        </ul>
      ) : (
        editing === null && (
          <div className="rounded-[1.75rem] border border-dashed border-line px-6 py-16 text-center">
            <p className="headline text-3xl">Brak zapisanych adresów</p>
            <p className="mt-2 text-muted">Zapisany adres wybierzesz jednym kliknięciem w kasie.</p>
          </div>
        )
      )}
    </section>
  )
}
