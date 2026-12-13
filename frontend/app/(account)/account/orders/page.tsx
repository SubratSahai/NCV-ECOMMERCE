'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import { useOrders } from '@/lib/queries/orders'
import { useAuthStore } from '@/lib/store/authStore'
import { runRazorpayCheckoutForOrder } from '@/lib/razorpay'
import { getOrderStatusBadge, formatDate, formatINR } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { CreditCard, ExternalLink, Package } from 'lucide-react'
import { toast } from 'sonner'

export default function AccountOrdersPage() {
  const qc = useQueryClient()
  const { customer } = useAuthStore()
  const { data, isLoading, isError } = useOrders()
  const orders = data?.data ?? []
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null)

  const handleRetryPayment = async (orderId: string, orderNumber: string) => {
    setPayingOrderId(orderId)
    try {
      const { paymentId } = await runRazorpayCheckoutForOrder({
        orderId,
        orderNumber,
        prefill: {
          name: customer?.full_name || '',
          email: customer?.email || '',
          contact: customer?.phone || '',
        },
      })
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success(`Payment verified (${paymentId})! Order ${orderNumber} is now Confirmed.`)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error)?.message
      if (msg !== 'PAYMENT_DISMISSED') {
        toast.error(msg || 'Failed to complete payment. Please try again.')
      }
    } finally {
      setPayingOrderId(null)
    }
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h1 className="text-2xl font-manrope font-bold text-nvc-navy mb-6">
        My Orders &amp; Quote Requests
      </h1>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError || orders.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-600 font-medium">No orders found yet</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">
            Once you place an order or request a quote, it will appear here.
          </p>
          <Link
            href="/c/led-lighting"
            className="inline-block px-4 py-2 bg-nvc-blue text-white rounded-lg text-sm font-medium"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-nvc-grey text-nvc-navy">
              <tr>
                <th className="py-3 px-4 rounded-l-lg">Order #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Tracking</th>
                <th className="py-3 px-4 rounded-r-lg">Total &amp; Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => {
                const badge = getOrderStatusBadge(order.status)
                const oid = String(order.id)
                const canRetryPay =
                  order.payment_status !== 'paid' &&
                  order.status !== 'cancelled' &&
                  order.total > 0

                return (
                  <tr key={oid} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-semibold text-nvc-navy">
                      {order.order_number}
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="py-3 px-4">{order.items?.length ?? 0} items</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                          order.payment_status === 'paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {order.awb_code ? (
                        <div className="space-y-0.5">
                          <div className="font-mono font-semibold text-nvc-navy">
                            {order.awb_code}
                          </div>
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
                      ) : (
                        <span className="text-gray-400">Preparing</span>
                      )}
                    </td>
                    <td className="py-3 px-4 space-y-1.5">
                      <div className="font-medium text-nvc-navy">
                        {order.total > 0 ? formatINR(order.total) : 'Price on Request'}
                      </div>
                      {canRetryPay && (
                        <button
                          type="button"
                          disabled={payingOrderId === oid}
                          onClick={() => void handleRetryPayment(oid, order.order_number)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-nvc-navy text-nvc-gold text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                        >
                          <CreditCard className="w-3 h-3" />
                          {payingOrderId === oid ? 'Opening...' : 'Retry / Pay Now'}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
