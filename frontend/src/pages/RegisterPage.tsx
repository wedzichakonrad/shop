import { zodResolver } from '@hookform/resolvers/zod'
import { type RegisterInput, registerSchema } from '@lumora/shared'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { homeFor, safeRedirect, useMe, useRegister } from '@/features/auth/api'
import { AuthCard } from '@/features/auth/components/AuthCard'
import { applyServerErrors } from '@/lib/forms'

export function RegisterPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { data: me } = useMe()
  const registerUser = useRegister()
  const [formError, setFormError] = useState('')
  const next = params.get('next')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) })

  if (me && !registerUser.isSuccess)
    return <Navigate to={safeRedirect(next, homeFor(me))} replace />

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      await registerUser.mutateAsync(values)
      await navigate(safeRedirect(next, '/konto'), { replace: true })
    } catch (error) {
      setFormError(applyServerErrors(error, setError))
    }
  })

  return (
    <AuthCard
      title="Załóż konto"
      subtitle={
        <>
          Masz już konto?{' '}
          <Link
            to={`/logowanie${next ? `?next=${encodeURIComponent(next)}` : ''}`}
            className="text-accent underline-offset-4 hover:underline"
          >
            Zaloguj się
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Alert>{formError}</Alert>
        <TextField
          label="Imię"
          autoComplete="given-name"
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Hasło"
          type="password"
          autoComplete="new-password"
          hint="Co najmniej 8 znaków."
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={registerUser.isPending}>
          {registerUser.isPending ? 'Tworzenie konta…' : 'Załóż konto'}
        </Button>
      </form>
    </AuthCard>
  )
}
