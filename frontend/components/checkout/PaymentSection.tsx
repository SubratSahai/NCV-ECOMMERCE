'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ShieldCheck, CreditCard, FileText } from 'lucide-react'

interface PaymentSectionProps {
  onComplete: (method: string) => void
  onBack: () => void
  isSubmitting: boolean
}

export function PaymentSection({
  onComplete,
  onBack,
  isSubmitting,
}: PaymentSectionProps) {
  const [method, setMethod] = useState<'quote_request' | 'razorpay'>('quote_request')

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label
          className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
            method === 'quote_request'
              ? 'border-nvc-blue bg-blue-50/40'
              : 'hover:bg-gray-50'
          }`}
        >
          <input
            type="radio"
            name="payment_method"
            checked={method === 'quote_request'}
            onChange={() => setMethod('quote_request')}
            className="mt-1 accent-nvc-blue"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 font-semibold text-nvc-navy">
              <FileText className="w-4 h-4 text-nvc-blue" />
              Request Proforma Invoice &amp; Pay on Confirmation (Recommended)
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Since selected products are Price on Request, our sales team will share a formal quote &amp; payment link within 2 business hours.
            </p>
          </div>
        </label>

        <label
          className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
            method === 'razorpay'
              ? 'border-nvc-blue bg-blue-50/40'
              : 'hover:bg-gray-50'
          }`}
        >
          <input
            type="radio"
            name="payment_method"
            checked={method === 'razorpay'}
            onChange={() => setMethod('razorpay')}
            className="mt-1 accent-nvc-blue"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 font-semibold text-nvc-navy">
              <CreditCard className="w-4 h-4 text-nvc-blue" />
              Razorpay (UPI / Cards / NetBanking)
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Instant payment gateway stub for pre-priced orders.
            </p>
          </div>
        </label>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500 bg-nvc-grey p-3 rounded-lg">
        <ShieldCheck className="w-4 h-4 text-green-600 flex-shrink-0" />
        <span>256-bit SSL encrypted checkout. Your business &amp; billing details are safe.</span>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
          Back
        </Button>
        <Button
          type="button"
          variant="navy"
          onClick={() => onComplete(method)}
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Submitting Order...' : 'Place Order / Request Quote'}
        </Button>
      </div>
    </div>
  )
}
