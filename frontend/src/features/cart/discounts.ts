import type { Discount } from '@lumora/shared'
import { useMutation } from '@tanstack/react-query'

import { api } from '@/lib/api'

export const useCheckDiscount = () =>
  useMutation({
    mutationFn: async (code: string) =>
      (await api.get<{ discount: Discount }>(`/discounts/${encodeURIComponent(code.trim())}`))
        .discount,
  })
