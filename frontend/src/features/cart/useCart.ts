import { useMemo } from 'react'

import { useProducts } from '@/features/products/api'

import { summarizeCart, useCartStore } from './store'

const NO_PRODUCTS = [] as const

export function useCart() {
  const lines = useCartStore((state) => state.lines)
  const { data: products = NO_PRODUCTS, isPending } = useProducts()
  return { ...useMemo(() => summarizeCart(lines, products), [lines, products]), isPending }
}
