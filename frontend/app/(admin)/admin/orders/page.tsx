import type { Metadata } from 'next'
import { OrderTable } from '@/components/admin/OrderTable'

export const metadata: Metadata = { title: 'Orders | NVC Admin' }

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Orders</h1>
      <OrderTable />
    </div>
  )
}
