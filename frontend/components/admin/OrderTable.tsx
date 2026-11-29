'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { getOrderStatusBadge, formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'

interface AdminOrder {
  id: string
  order_number: string
  customer_email?: string
  first_name?: string
  last_name?: string
  item_count?: number
  status: string
  total?: number
  created_at: string
}

export function OrderTable() {
  const qc = useQueryClient()

  const { data: orders = [], isLoading } = useQuery<AdminOrder[]>({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data } = await api.get('/admin/orders', { params: { limit: 50 } })
      return data?.data?.data ?? data?.data ?? []
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await api.patch(`/admin/orders/${id}/status`, { status })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Order status updated')
    },
    onError: () => {
      toast.error('Failed to update order status')
    },
  })

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm overflow-x-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-manrope font-bold text-lg text-nvc-navy">
          Order Management ({orders.length})
        </h3>
      </div>
      {orders.length === 0 ? (
        <p className="text-sm text-gray-500 py-8 text-center">
          No customer orders have been placed yet.
        </p>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="bg-nvc-grey text-nvc-navy">
            <tr>
              <th className="py-3 px-4 rounded-l-lg">Order #</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Items</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 rounded-r-lg">Update Workflow</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((order) => {
              const badge = getOrderStatusBadge(order.status)
              const customerName =
                [order.first_name, order.last_name].filter(Boolean).join(' ') ||
                order.customer_email ||
                'Customer'
              return (
                <tr key={order.id} className="hover:bg-nvc-grey/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-nvc-navy">
                    {order.order_number}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-nvc-navy">{customerName}</div>
                    {order.customer_email && (
                      <div className="text-xs text-gray-400">{order.customer_email}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="py-3 px-4">{order.item_count ?? 0}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={order.status}
                      disabled={updateStatusMutation.isPending}
                      onChange={(e) =>
                        updateStatusMutation.mutate({ id: order.id, status: e.target.value })
                      }
                      className="border rounded-md px-2 py-1 text-xs bg-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
