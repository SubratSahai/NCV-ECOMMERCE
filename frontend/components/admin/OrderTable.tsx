'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CreditCard, ExternalLink, PackageCheck, Send, Truck } from 'lucide-react'
import api from '@/lib/api'
import { getOrderStatusBadge, formatDate, formatINR } from '@/lib/utils'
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
  payment_status?: string
  payment_method?: string
  payment_transaction_id?: string | null
  shiprocket_order_id?: string | null
  shiprocket_shipment_id?: string | null
  awb_code?: string | null
  courier_name?: string | null
  tracking_url?: string | null
  total?: number
  created_at: string
}

interface IntegrationsStatus {
  razorpay: { razorpay_enabled: boolean; mode: 'test' | 'live' }
  shiprocket: {
    configured: boolean
    connected: boolean
    pickup_locations: Array<{ pickup_location: string; city: string; pin_code: string }>
    error?: string | null
  }
}

export function OrderTable() {
  const qc = useQueryClient()
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null)

  const { data: integrations } = useQuery<IntegrationsStatus>({
    queryKey: ['admin-integrations-status'],
    queryFn: async () => {
      const { data } = await api.get('/admin/integrations/status')
      return data?.data
    },
  })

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

  const handlePushShiprocket = async (orderId: string) => {
    setBusyOrderId(orderId)
    try {
      await api.post(`/admin/orders/${orderId}/shiprocket`)
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
      toast.success('Order pushed to Shiprocket! You can now assign an AWB.')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create Shiprocket order'
      if (msg.toLowerCase().includes('kyc')) {
        toast.error('Shiprocket Seller KYC is pending. Complete Aadhaar/GST KYC in Shiprocket Settings → KYC to enable shipping.')
      } else {
        toast.error(msg)
      }
    } finally {
      setBusyOrderId(null)
    }
  }

  const handleAssignAwb = async (orderId: string) => {
    setBusyOrderId(orderId)
    try {
      const { data } = await api.post(`/admin/orders/${orderId}/shiprocket/awb`)
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
      toast.success(`AWB Assigned: ${data?.data?.awb_code || 'Courier Assigned'}`)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to assign AWB (verify Shiprocket wallet balance & pickup address)'
      toast.error(msg)
    } finally {
      setBusyOrderId(null)
    }
  }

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
    <div className="space-y-4">
      {/* Integration Status Bar */}
      {integrations && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-nvc-blue flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-nvc-navy uppercase">Razorpay Gateway</p>
                <p className="text-xs text-gray-500">
                  {integrations.razorpay.razorpay_enabled
                    ? `Active (${integrations.razorpay.mode.toUpperCase()} Mode)`
                    : 'Not configured in backend/.env'}
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                integrations.razorpay.razorpay_enabled
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              {integrations.razorpay.razorpay_enabled ? 'Connected' : 'Disabled'}
            </span>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-nvc-navy uppercase">Shiprocket Logistics</p>
                <p className="text-xs text-gray-500">
                  {integrations.shiprocket.connected
                    ? `Pickup: ${
                        integrations.shiprocket.pickup_locations
                          .map((p) => `${p.pickup_location} (${p.pin_code})`)
                          .join(', ') || 'Connected'
                      }`
                    : integrations.shiprocket.error || 'Not configured'}
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                integrations.shiprocket.connected
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {integrations.shiprocket.connected ? 'Live Ready' : 'Disconnected'}
            </span>
          </div>
        </div>
      )}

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
                <th className="py-3 px-4">Total / Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Shiprocket Dispatch</th>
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
                const isBusy = busyOrderId === order.id

                return (
                  <tr key={order.id} className="hover:bg-nvc-grey/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-nvc-navy">{order.order_number}</div>
                      <div className="text-[11px] text-gray-400">
                        {formatDate(order.created_at)} &middot; {order.item_count ?? 0} items
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-nvc-navy">{customerName}</div>
                      {order.customer_email && (
                        <div className="text-xs text-gray-400">{order.customer_email}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-nvc-navy">
                        {order.total && order.total > 0 ? formatINR(order.total) : 'Quote Based'}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            order.payment_status === 'paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {order.payment_status || 'pending'}
                        </span>
                        {order.payment_transaction_id && (
                          <span className="text-[10px] font-mono text-gray-400">
                            {order.payment_transaction_id}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {order.awb_code ? (
                        <div className="text-xs space-y-0.5">
                          <div className="font-semibold text-emerald-700 flex items-center gap-1">
                            <PackageCheck className="w-3.5 h-3.5" />
                            {order.courier_name || 'Shipped'}
                          </div>
                          <div className="font-mono text-[11px] text-gray-600">{order.awb_code}</div>
                          {order.tracking_url && (
                            <a
                              href={order.tracking_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-nvc-blue hover:underline"
                            >
                              Track <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ) : order.shiprocket_shipment_id ? (
                        <div className="space-y-1">
                          <div className="text-[11px] text-gray-500">
                            SR ID: {order.shiprocket_order_id}
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleAssignAwb(order.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-nvc-blue text-white text-xs font-medium hover:opacity-90 disabled:opacity-50"
                          >
                            <Truck className="w-3 h-3" />
                            {isBusy ? 'Working...' : 'Assign AWB'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy || !integrations?.shiprocket.connected}
                          onClick={() => void handlePushShiprocket(order.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-nvc-navy text-nvc-gold text-xs font-medium hover:opacity-90 disabled:opacity-40"
                        >
                          <Send className="w-3 h-3" />
                          {isBusy ? 'Pushing...' : 'Push to Shiprocket'}
                        </button>
                      )}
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
    </div>
  )
}
