'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ExternalLink, PackageSearch, Truck } from 'lucide-react'
import api from '@/lib/api'
import { formatDate, formatINR, getOrderStatusBadge } from '@/lib/utils'

interface TrackResponse {
  order_number: string
  status: string
  payment_status: string
  total: number
  city?: string
  state?: string
  pincode?: string
  created_at: string
  shipment?: {
    courier_name?: string
    awb_code?: string
    tracking_url?: string
    status?: string
  } | null
  tracking?: {
    tracking_data?: {
      shipment_track?: Array<{
        current_status?: string
        edd?: string
        destination?: string
      }>
      shipment_track_activities?: Array<{
        date?: string
        status?: string
        activity?: string
        location?: string
      }>
    }
  } | null
}

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<TrackResponse | null>(null)

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId.trim() || !mobile.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const { data } = await api.get('/orders/track', {
        params: { order_number: orderId.trim(), phone: mobile.trim() },
      })
      setResult(data?.data)
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'No matching order found for that Order ID and mobile number.'
      )
    } finally {
      setLoading(false)
    }
  }

  const badge = result ? getOrderStatusBadge(result.status) : null
  const trackSummary = result?.tracking?.tracking_data?.shipment_track?.[0]
  const activities = result?.tracking?.tracking_data?.shipment_track_activities ?? []

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-xl">
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <PackageSearch className="w-7 h-7 text-nvc-blue" />
            <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
              Track Your Order
            </h1>
          </div>
          <p className="text-sm text-gray-600 mb-6">
            Enter your Order ID and registered 10-digit mobile number to view live order &amp; Shiprocket shipment updates.
          </p>

          <form onSubmit={handleTrack} className="space-y-4">
            <div>
              <Label htmlFor="track-order">Order ID *</Label>
              <Input
                id="track-order"
                required
                placeholder="e.g. NVC-20261211-12345"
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
            <Button type="submit" variant="navy" className="w-full" disabled={loading}>
              {loading ? 'Checking Live Status...' : 'Track Order'}
            </Button>
          </form>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-6 p-5 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3 text-sm text-nvc-navy">
              <div className="flex items-center justify-between">
                <span className="font-bold">{result.order_number}</span>
                {badge && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.color}`}>
                    {badge.label}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <p>Placed: {formatDate(result.created_at)}</p>
                {result.city && (
                  <p>
                    Destination: {result.city}, {result.state} - {result.pincode}
                  </p>
                )}
                <p>
                  Amount: {result.total > 0 ? formatINR(result.total) : 'Quote Based'} &middot; Payment:{' '}
                  <strong className="uppercase">{result.payment_status}</strong>
                </p>
              </div>

              {result.shipment && (
                <div className="pt-3 border-t border-blue-200 space-y-1.5 text-xs">
                  <div className="font-semibold flex items-center gap-1.5 text-nvc-navy">
                    <Truck className="w-4 h-4 text-nvc-blue" />
                    Shiprocket Dispatch Details
                  </div>
                  {result.shipment.courier_name && (
                    <p>Courier: {result.shipment.courier_name}</p>
                  )}
                  {result.shipment.awb_code && (
                    <p>
                      AWB: <span className="font-mono font-semibold">{result.shipment.awb_code}</span>
                    </p>
                  )}
                  {trackSummary?.current_status && (
                    <p>Live Status: {trackSummary.current_status}</p>
                  )}
                  {result.shipment.tracking_url && (
                    <a
                      href={result.shipment.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-nvc-blue font-semibold hover:underline"
                    >
                      Open Live Tracking Page <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {activities.length > 0 && (
                    <div className="mt-2 space-y-1 max-h-40 overflow-y-auto bg-white p-2.5 rounded border border-blue-100">
                      {activities.slice(0, 6).map((act, idx) => (
                        <div key={idx} className="text-[11px] text-gray-600 border-b last:border-0 pb-1">
                          <span className="font-semibold text-nvc-navy">{act.activity || act.status}</span>
                          {act.location ? ` — ${act.location}` : ''}
                          {act.date ? ` (${act.date})` : ''}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
