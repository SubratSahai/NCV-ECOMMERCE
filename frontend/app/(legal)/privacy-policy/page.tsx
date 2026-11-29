import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy Policy | NVC' }

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-xl p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Privacy Policy</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          NVC (New Venture Corporation) respects your privacy and is committed to protecting your personal and business information. We collect only the details necessary to process orders, prepare B2B quotations, issue GST invoices, and deliver products across India.
        </p>
        <h2 className="text-xl font-manrope font-bold text-nvc-navy pt-2">Information We Collect</h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          Contact details (name, email, phone), shipping/billing addresses, and optional GSTIN information provided voluntarily during checkout or enquiry submission.
        </p>
      </div>
    </div>
  )
}
