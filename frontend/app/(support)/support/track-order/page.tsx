'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PackageSearch } from 'lucide-react'

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('')
  const [mobile, setMobile] = useState('')
  const [result, setResult] = useState<string | null>(null)

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId.trim() || !mobile.trim()) return
    setResult(
      `Order ${orderId.toUpperCase()} is currently being processed by our Pune fulfillment center.`
    )
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-lg">
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <PackageSearch className="w-7 h-7 text-nvc-blue" />
            <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
              Track Your Order
            </h1>
          </div>
          <p className="text-sm text-gray-600 mb-6">
            Enter your Order ID and registered mobile number to check status.
          </p>

          <form onSubmit={handleTrack} className="space-y-4">
            <div>
              <Label htmlFor="track-order">Order ID *</Label>
              <Input
                id="track-order"
                required
                placeholder="e.g. NVC-104291"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="track-mobile">Registered Mobile Number *</Label>
              <Input
                id="track-mobile"
                required
                placeholder="10-digit mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <Button type="submit" variant="navy" className="w-full">
              Track Order
            </Button>
          </form>

          {result && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-nvc-navy">
              {result}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
