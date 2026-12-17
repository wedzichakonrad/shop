import { QueryClient } from '@tanstack/react-query'

import { isApiError } from './api'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Client errors (404, 401...) will not fix themselves on retry.
        retry: (failureCount, error) =>
          !(isApiError(error) && error.status >= 400 && error.status < 500) && failureCount < 2,
      },
    },
  })
}

export const queryKeys = {
  me: ['auth', 'me'] as const,
  products: ['products'] as const,
  product: (slug: string) => ['products', slug] as const,
  myOrders: ['orders', 'mine'] as const,
  order: (id: number) => ['orders', id] as const,
  favorites: ['account', 'favorites'] as const,
  addresses: ['account', 'addresses'] as const,
  adminOrders: (status?: string) => ['admin', 'orders', status ?? 'all'] as const,
  adminOrder: (id: number) => ['admin', 'orders', 'detail', id] as const,
  adminStats: ['admin', 'stats'] as const,
  adminMessages: ['admin', 'messages'] as const,
}
