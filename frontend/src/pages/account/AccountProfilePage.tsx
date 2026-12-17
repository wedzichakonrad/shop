import { zodResolver } from '@hookform/resolvers/zod'
import {
  type ChangePasswordInput,
  changePasswordSchema,
  type UpdateProfileInput,
  updateProfileSchema,
} from '@lumora/shared'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { onCardField, TextField } from '@/components/ui/Field'
import { useChangePassword, useUpdateProfile } from '@/features/account/api'
import { useMe } from '@/features/auth/api'
import { applyServerErrors } from '@/lib/forms'

const card = 'space-y-5 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8'

function ProfileForm({ name, email }: UpdateProfileInput) {
  const update = useUpdateProfile()
  const [message, setMessage] = useState({ error: '', success: '' })
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
    reset,
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name, email },
  })

  const onSubmit = handleSubmit(async (values) => {
    setMessage({ error: '', success: '' })
    try {
      const user = await update.mutateAsync(values)
      reset({ name: user.name, email: user.email })
      setMessage({ error: '', success: 'Zapisano zmiany.' })
    } catch (error) {
      setMessage({ error: applyServerErrors(error, setError), success: '' })
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Dane osobowe" className={card}>
      <h2 className="headline text-3xl">Dane osobowe</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Imię"
          autoComplete="given-name"
          className={onCardField}
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          className={onCardField}
          error={errors.email?.message}
          {...register('email')}
        />
      </div>
      <Alert>{message.error}</Alert>
      <Alert tone="success">{message.success}</Alert>
      <Button type="submit" disabled={!isDirty || update.isPending}>
        {update.isPending ? 'Zapisywanie…' : 'Zapisz zmiany'}
      </Button>
    </form>
  )
}

function PasswordForm() {
  const change = useChangePassword()
  const [message, setMessage] = useState({ error: '', success: '' })
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setMessage({ error: '', success: '' })
    try {
      await change.mutateAsync(values)
      reset()
      setMessage({
        error: '',
        success: 'Hasło zmienione. Pozostałe urządzenia zostały wylogowane.',
      })
    } catch (error) {
      setMessage({ error: applyServerErrors(error, setError), success: '' })
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Zmiana hasła" className={card}>
      <h2 className="headline text-3xl">Hasło</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Obecne hasło"
          type="password"
          autoComplete="current-password"
          className={onCardField}
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <TextField
          label="Nowe hasło"
          type="password"
          autoComplete="new-password"
          hint="Co najmniej 8 znaków."
          className={onCardField}
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
      </div>
      <Alert>{message.error}</Alert>
      <Alert tone="success">{message.success}</Alert>
      <Button type="submit" disabled={change.isPending}>
        {change.isPending ? 'Zmienianie…' : 'Zmień hasło'}
      </Button>
    </form>
  )
}

export function AccountProfilePage() {
  const { data: user } = useMe()
  if (!user) return null

  return (
    <div className="space-y-6">
      <ProfileForm name={user.name} email={user.email} />
      <PasswordForm />
    </div>
  )
}
