import type { Metadata } from 'next'
import { BannerManager } from '@/components/admin/BannerManager'

export const metadata: Metadata = { title: 'Banners | NVC Admin' }

export default function AdminBannersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Banner Management</h1>
      <BannerManager />
    </div>
  )
}
