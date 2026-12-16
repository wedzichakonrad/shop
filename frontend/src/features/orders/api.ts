import type {
  AdminStats,
  ContactMessage,
  CreateOrderInput,
  OrderDetail,
  OrderStatus,
  OrderSummary,
} from '@lumora/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'

interface OrderResponse {
  order: OrderDetail
}

export const useMyOrders = () =>
  useQuery({
    queryKey: queryKeys.myOrders,
    queryFn: async () => (await api.get<{ orders: OrderSummary[] }>('/orders')).orders,
  })

export const useOrder = (id: number) =>
  useQuery({
    queryKey: queryKeys.order(id),
    queryFn: async () => (await api.get<OrderResponse>(`/orders/${id}`)).order,
  })

export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateOrderInput) =>
      (await api.post<OrderResponse>('/orders', input)).order,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(order.id), order)
      void queryClient.invalidateQueries({ queryKey: queryKeys.myOrders })
    },
    // Stock changes either way (reserved, or we just learned it ran out).
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.products }),
  })
}

export function useCancelOrder(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => (await api.post<OrderResponse>(`/orders/${id}/cancel`)).order,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(id), order)
      void queryClient.invalidateQueries({ queryKey: queryKeys.myOrders })
      void queryClient.invalidateQueries({ queryKey: queryKeys.products })
    },
  })
}

// ---- shop account ----

export const useAdminStats = () =>
  useQuery({
    queryKey: queryKeys.adminStats,
    queryFn: async () => (await api.get<{ stats: AdminStats }>('/admin/stats')).stats,
  })

export const useAdminOrders = (status?: OrderStatus) =>
  useQuery({
    queryKey: queryKeys.adminOrders(status),
    queryFn: async () =>
      (
        await api.get<{ orders: OrderSummary[] }>(
          `/admin/orders${status ? `?status=${status}` : ''}`,
        )
      ).orders,
    placeholderData: (previous) => previous,
  })

export const useAdminOrder = (id: number) =>
  useQuery({
    queryKey: queryKeys.adminOrder(id),
    queryFn: async () => (await api.get<OrderResponse>(`/admin/orders/${id}`)).order,
  })

export function useUpdateOrderStatus(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { status: OrderStatus; note?: string }) =>
      (await api.patch<OrderResponse>(`/admin/orders/${id}/status`, input)).order,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.adminOrder(id), order)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminStats })
      void queryClient.invalidateQueries({ queryKey: queryKeys.products })
    },
  })
}

export const useAdminMessages = () =>
  useQuery({
    queryKey: queryKeys.adminMessages,
    queryFn: async () =>
      (await api.get<{ messages: ContactMessage[] }>('/admin/messages')).messages,
  })
