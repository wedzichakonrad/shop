import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'

import { PageLoader } from '@/components/ui/Skeleton'

import { useMe } from '../api'

interface RequireAuthProps {
  children: ReactNode
  adminOnly?: boolean
}

export function RequireAuth({ children, adminOnly = false }: RequireAuthProps) {
  const { data: user, isPending } = useMe()
  const location = useLocation()

  if (isPending) return <PageLoader />
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/logowanie?next=${next}`} replace />
  }
  if (adminOnly && user.role !== 'admin') return <Navigate to="/konto" replace />
  return children
}
