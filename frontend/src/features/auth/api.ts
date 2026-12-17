import type { LoginInput, PublicUser, RegisterInput } from '@lumora/shared'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api, isApiError } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'

interface AuthResponse {
  user: PublicUser
}

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return (await api.get<AuthResponse>('/auth/me')).user
      } catch (error) {
        if (isApiError(error, 401)) return null
        throw error
      }
    },
    staleTime: Infinity,
  })
}

/** Data that belongs to whoever was logged in must not leak to the next session. */
function clearPrivateData(queryClient: QueryClient) {
  for (const key of ['orders', 'admin', 'account']) queryClient.removeQueries({ queryKey: [key] })
}

function useAuthMutation<Input>(path: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Input) => (await api.post<AuthResponse>(path, input)).user,
    onSuccess: (user) => {
      clearPrivateData(queryClient)
      queryClient.setQueryData(queryKeys.me, user)
    },
  })
}

export const useLogin = () => useAuthMutation<LoginInput>('/auth/login')
export const useRegister = () => useAuthMutation<RegisterInput>('/auth/register')

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<undefined>('/auth/logout'),
    onSuccess: () => {
      clearPrivateData(queryClient)
      queryClient.setQueryData(queryKeys.me, null)
    },
  })
}

/** Only allow same-site relative redirects, so `?next=` cannot send users to another domain. */
export function safeRedirect(next: string | null, fallback: string) {
  return next?.startsWith('/') && !next.startsWith('//') ? next : fallback
}

export const homeFor = (user: PublicUser) => (user.role === 'admin' ? '/panel' : '/konto')
