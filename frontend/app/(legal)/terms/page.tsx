import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms & Conditions | NVC' }

export default function TermsPage() {
  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-xl p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Terms &amp; Conditions</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          By accessing and placing orders or quote requests on the NVC website, you agree to our standard commercial terms. All quotations issued by NVC are valid for 15 days unless specified otherwise, and subject to stock availability.
        </p>
      </div>
    </div>
  )
}
