import { zodResolver } from '@hookform/resolvers/zod'
import { type SavedAddress, type SavedAddressInput, savedAddressSchema } from '@lumora/shared'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { onCardField, TextField } from '@/components/ui/Field'
import { applyServerErrors } from '@/lib/forms'

import { useSaveAddress } from '../api'

interface AddressFormProps {
  address?: SavedAddress
  onDone: () => void
}

export function AddressForm({ address, onDone }: AddressFormProps) {
  const save = useSaveAddress()
  const [formError, setFormError] = useState('')
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SavedAddressInput, unknown, z.output<typeof savedAddressSchema>>({
    resolver: zodResolver(savedAddressSchema),
    defaultValues: address ?? {
      label: '',
      address: { fullName: '', street: '', postalCode: '', city: '', phone: '' },
      isDefault: false,
    },
  })

  const onSubmit = handleSubmit(async (input) => {
    setFormError('')
    try {
      await save.mutateAsync({ id: address?.id, input })
      onDone()
    } catch (error) {
      setFormError(applyServerErrors(error, setError))
    }
  })

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={address ? `Edytuj adres ${address.label}` : 'Nowy adres'}
      className="space-y-4 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8"
    >
      <h3 className="headline text-2xl">{address ? 'Edytuj adres' : 'Nowy adres'}</h3>
      <TextField
        label="Nazwa adresu"
        placeholder="np. Dom, Praca"
        className={onCardField}
        error={errors.label?.message}
        {...register('label')}
      />
      <TextField
        label="Imię i nazwisko"
        autoComplete="name"
        className={onCardField}
        error={errors.address?.fullName?.message}
        {...register('address.fullName')}
      />
      <TextField
        label="Ulica i numer"
        autoComplete="street-address"
        className={onCardField}
        error={errors.address?.street?.message}
        {...register('address.street')}
      />
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <TextField
          label="Kod pocztowy"
          autoComplete="postal-code"
          placeholder="00-000"
          inputMode="numeric"
          className={onCardField}
          error={errors.address?.postalCode?.message}
          {...register('address.postalCode')}
        />
        <TextField
          label="Miasto"
          autoComplete="address-level2"
          className={onCardField}
          error={errors.address?.city?.message}
          {...register('address.city')}
        />
      </div>
      <TextField
        label="Telefon"
        type="tel"
        autoComplete="tel"
        className={onCardField}
        error={errors.address?.phone?.message}
        {...register('address.phone')}
      />
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" className="size-4 accent-ink" {...register('isDefault')} />
        Ustaw jako domyślny
      </label>
      <Alert>{formError}</Alert>
      <div className="flex gap-2">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Zapisywanie…' : 'Zapisz adres'}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Anuluj
        </Button>
      </div>
    </form>
  )
}
