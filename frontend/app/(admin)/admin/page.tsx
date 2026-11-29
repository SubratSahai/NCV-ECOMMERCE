import type { Metadata } from 'next'
import { AnalyticsDashboard } from '@/components/admin/AnalyticsDashboard'

export const metadata: Metadata = {
  title: 'Admin Dashboard | NVC',
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
        Dashboard Overview
      </h1>
      <AnalyticsDashboard />
    </div>
  )
}
