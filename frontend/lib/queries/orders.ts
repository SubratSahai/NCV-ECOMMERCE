import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import type { Order, ApiResponse, PaginatedResponse, Address } from '@/types'

export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<Order>>>('/orders')
      return data.data
    },
  })
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Order>>(`/orders/${id}`)
      return data.data
    },
    enabled: !!id,
  })
}

export function usePlaceOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: unknown) => {
      const { data } = await api.post<ApiResponse<Order>>('/orders/checkout', payload)
      return data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export function useCancelOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (orderId: number) => {
      const { data } = await api.post<ApiResponse<Order>>(`/orders/${orderId}/cancel`)
      return data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export function useAddresses() {
  return useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Address[]>>('/customers/addresses')
      return data.data
    },
  })
}

export function useSaveAddress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (address: Address) => {
      if (address.id) {
        const { data } = await api.put<ApiResponse<Address>>(
          `/customers/addresses/${address.id}`,
          address
        )
        return data.data
      }
      const { data } = await api.post<ApiResponse<Address>>(
        '/customers/addresses',
        address
      )
      return data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['addresses'] })
    },
  })
}
