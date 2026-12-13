'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ShieldCheck, CreditCard, FileText } from 'lucide-react'
import { formatINR } from '@/lib/utils'

interface PaymentSectionProps {
  onComplete: (method: 'razorpay' | 'quote_request') => void
  onBack: () => void
  isSubmitting: boolean
  canPayOnline: boolean
  totalAmount: number
  razorpayEnabled: boolean
  razorpayMode?: 'test' | 'live'
}

export function PaymentSection({
  onComplete,
  onBack,
  isSubmitting,
  canPayOnline,
  totalAmount,
  razorpayEnabled,
  razorpayMode,
}: PaymentSectionProps) {
  const onlineAvailable = canPayOnline && razorpayEnabled
  const [method, setMethod] = useState<'quote_request' | 'razorpay'>(
    onlineAvailable ? 'razorpay' : 'quote_request'
  )

  useEffect(() => {
    if (onlineAvailable) {
      setMethod('razorpay')
    } else {
      setMethod('quote_request')
    }
  }, [onlineAvailable])

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label
          className={`flex items-start gap-3 p-4 border rounded-lg transition-colors ${
            !onlineAvailable ? 'opacity-60 cursor-not-allowed bg-gray-50' : 'cursor-pointer'
          } ${
            method === 'razorpay' && onlineAvailable
              ? 'border-nvc-blue bg-blue-50/40'
              : 'hover:bg-gray-50'
          }`}
        >
          <input
            type="radio"
            name="payment_method"
            disabled={!onlineAvailable}
            checked={method === 'razorpay'}
            onChange={() => setMethod('razorpay')}
            className="mt-1 accent-nvc-blue"
          />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 font-semibold text-nvc-navy">
              <CreditCard className="w-4 h-4 text-nvc-blue" />
              <span>Razorpay (UPI / Cards / NetBanking / Wallets)</span>
              {razorpayEnabled && (
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    razorpayMode === 'test'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {razorpayMode === 'test' ? 'Test Mode Active' : 'Live Secure Gateway'}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {onlineAvailable
                ? `Pay ${formatINR(totalAmount)} instantly using Razorpay Checkout.`
                : 'Available for orders with priced items total ₹1 or higher.'}
            </p>
          </div>
        </label>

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
              Request Proforma Invoice &amp; Pay on Confirmation (B2B / Quote)
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Our sales team will share a formal GST proforma invoice &amp; payment link within 2 business hours.
            </p>
          </div>
        </label>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500 bg-nvc-grey p-3 rounded-lg">
        <ShieldCheck className="w-4 h-4 text-green-600 flex-shrink-0" />
        <span>256-bit SSL encrypted checkout powered by Razorpay. Your billing details are safe.</span>
      </div>

      {razorpayEnabled && razorpayMode === 'test' && onlineAvailable && (
        <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
          <strong>Test Mode Note:</strong> Scanning the Test QR with a real mobile UPI app will fail because test keys are sandbox-only (and NPCI discontinued manual UPI ID collect prompts). To test payment in Test Mode, click <strong>Cards</strong>, <strong>Netbanking</strong>, or <strong>Wallet</strong> inside the Razorpay popup and simulate Success.
        </div>
      )}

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
          {isSubmitting
            ? 'Processing...'
            : method === 'razorpay' && onlineAvailable
            ? `Pay ${formatINR(totalAmount)} with Razorpay`
            : 'Place Order / Request Quote'}
        </Button>
      </div>
    </div>
  )
}
