import { zodResolver } from '@hookform/resolvers/zod'
import { type LoginInput, loginSchema } from '@lumora/shared'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { homeFor, safeRedirect, useLogin, useMe } from '@/features/auth/api'
import { AuthCard } from '@/features/auth/components/AuthCard'
import { applyServerErrors } from '@/lib/forms'

export function LoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { data: me } = useMe()
  const login = useLogin()
  const [formError, setFormError] = useState('')
  const next = params.get('next')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  if (me && !login.isSuccess) return <Navigate to={safeRedirect(next, homeFor(me))} replace />

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      const user = await login.mutateAsync(values)
      await navigate(safeRedirect(next, homeFor(user)), { replace: true })
    } catch (error) {
      setFormError(applyServerErrors(error, setError))
    }
  })

  return (
    <AuthCard
      title="Witaj ponownie"
      subtitle={
        <>
          Nie masz konta?{' '}
          <Link
            to={`/rejestracja${next ? `?next=${encodeURIComponent(next)}` : ''}`}
            className="text-accent underline-offset-4 hover:underline"
          >
            Załóż je w minutę
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Alert>{formError}</Alert>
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
          {login.isPending ? 'Logowanie…' : 'Zaloguj się'}
        </Button>
      </form>
    </AuthCard>
  )
}
