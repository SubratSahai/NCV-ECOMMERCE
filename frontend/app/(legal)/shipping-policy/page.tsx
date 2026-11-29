import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Shipping Policy | NVC' }

export default function ShippingPolicyPage() {
  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-xl p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Shipping Policy</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          We ship across all serviceable PIN codes in India from our Pune warehouse. Standard dispatch occurs within 1–2 business days after order confirmation. Bulk &amp; palletized industrial orders are shipped via trusted surface freight partners.
        </p>
      </div>
    </div>
  )
}
