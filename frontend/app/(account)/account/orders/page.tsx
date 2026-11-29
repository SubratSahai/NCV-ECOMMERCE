'use client'

import Link from 'next/link'
import { useOrders } from '@/lib/queries/orders'
import { getOrderStatusBadge, formatDate } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { Package } from 'lucide-react'

export default function AccountOrdersPage() {
  const { data, isLoading, isError } = useOrders()
  const orders = data?.data ?? []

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
                <th className="py-3 px-4 rounded-r-lg">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => {
                const badge = getOrderStatusBadge(order.status)
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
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
                    <td className="py-3 px-4 font-medium text-nvc-blue">
                      Price on Request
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
