import type { Metadata } from 'next'
import { BannerManager } from '@/components/admin/BannerManager'

export const metadata: Metadata = { title: 'Offers Carousel | NVC Admin' }

export default function AdminOffersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
          Offers Carousel Management
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Add, edit, hide, or delete the rolling offers shown at the top of the customer homepage.
        </p>
      </div>
      <BannerManager />
    </div>
  )
}
