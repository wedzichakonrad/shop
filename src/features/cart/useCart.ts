import { useMemo } from 'react'

import { summarizeCart, useCartStore } from './store'

export function useCart() {
  const lines = useCartStore((state) => state.lines)
  return useMemo(() => summarizeCart(lines), [lines])
}
