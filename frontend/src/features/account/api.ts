import type {
  ChangePasswordInput,
  PublicUser,
  SavedAddress,
  SavedAddressInput,
  UpdateProfileInput,
} from '@lumora/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useMe } from '@/features/auth/api'
import { api } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateProfileInput) =>
      (await api.patch<{ user: PublicUser }>('/account/profile', input)).user,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user)
    },
  })
}

export const useChangePassword = () =>
  useMutation({
    mutationFn: (input: ChangePasswordInput) => api.post<undefined>('/account/password', input),
  })

export const useAddresses = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.addresses,
    queryFn: async () =>
      (await api.get<{ addresses: SavedAddress[] }>('/account/addresses')).addresses,
    enabled,
  })

export function useSaveAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: number; input: SavedAddressInput }) =>
      (id === undefined
        ? await api.post<{ address: SavedAddress }>('/account/addresses', input)
        : await api.put<{ address: SavedAddress }>(`/account/addresses/${id}`, input)
      ).address,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.addresses }),
  })
}

export function useDeleteAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<undefined>(`/account/addresses/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.addresses }),
  })
}

const NO_FAVORITES: readonly string[] = []

/** Favorites need an account; for guests this is simply an empty list. */
export function useFavorites() {
  const { data: user } = useMe()
  const query = useQuery({
    queryKey: queryKeys.favorites,
    queryFn: async () => (await api.get<{ productIds: string[] }>('/account/favorites')).productIds,
    enabled: Boolean(user),
  })
  return { ...query, productIds: user ? (query.data ?? NO_FAVORITES) : NO_FAVORITES }
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, favorite }: { productId: string; favorite: boolean }) =>
      favorite
        ? api.put<undefined>(`/account/favorites/${productId}`)
        : api.delete<undefined>(`/account/favorites/${productId}`),
    // Optimistic: the heart fills instantly and rolls back if the request fails.
    onMutate: async ({ productId, favorite }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.favorites })
      const previous = queryClient.getQueryData<string[]>(queryKeys.favorites)
      queryClient.setQueryData<string[]>(queryKeys.favorites, (ids = []) =>
        favorite
          ? [productId, ...ids.filter((id) => id !== productId)]
          : ids.filter((id) => id !== productId),
      )
      return { previous }
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(queryKeys.favorites, context?.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.favorites }),
  })
}
