import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Refund & Cancellation Policy | NVC' }

export default function RefundPolicyPage() {
  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-xl p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Refund &amp; Return Policy</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          Products damaged in transit or exhibiting manufacturing defects are eligible for free replacement within 7 days of delivery. Please retain original packaging and submit a request via your Account Returns page.
        </p>
      </div>
    </div>
  )
}
