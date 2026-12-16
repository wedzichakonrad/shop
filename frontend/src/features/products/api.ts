import type { Product } from '@lumora/shared'
import { queryOptions, useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'

export const productsQuery = queryOptions({
  queryKey: queryKeys.products,
  queryFn: async () => (await api.get<{ products: Product[] }>('/products')).products,
})

export const useProducts = () => useQuery(productsQuery)

export const useProduct = (slug: string) =>
  useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: async () => (await api.get<{ product: Product }>(`/products/${slug}`)).product,
  })
