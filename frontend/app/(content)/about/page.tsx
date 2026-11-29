import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About NVC | New Venture Corporation',
  description: 'Learn about NVC (New Venture Corporation) — Pune-based electrical and LED lighting solutions provider since 2013.',
}

export default function AboutPage() {
  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl space-y-8">
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <p className="text-nvc-gold font-semibold text-sm uppercase tracking-wider mb-2">
            Since 2013
          </p>
          <h1 className="text-4xl font-manrope font-bold text-nvc-navy mb-4">
            About NVC (New Venture Corporation)
          </h1>
          <p className="text-gray-600 leading-relaxed mb-4">
            Headquartered in Pune, India, NVC (New Venture Corporation) is a trusted B2B and B2C provider of high-efficiency LED lighting, precision energy meters, and industrial electrical infrastructure.
          </p>
          <p className="text-gray-600 leading-relaxed mb-6">
            Through our flagship brand <strong>LUCASTA LED LIGHTS</strong>, we serve homes, offices, retail spaces, factories, warehouses, and infrastructure projects across India with reliable, BIS-compliant, and energy-saving solutions.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
            <div>
              <p className="text-2xl font-bold text-nvc-navy">2013</p>
              <p className="text-xs text-gray-500">Established</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-nvc-navy">100+</p>
              <p className="text-xs text-gray-500">SKU Catalogue</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-nvc-navy">Pan-India</p>
              <p className="text-xs text-gray-500">Distribution</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-nvc-navy">B2B &amp; B2C</p>
              <p className="text-xs text-gray-500">Fulfillment</p>
            </div>
          </div>
        </div>

        <div className="bg-nvc-navy text-white rounded-xl p-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-manrope font-bold">Partner With Us</h2>
            <p className="text-white/80 text-sm">Looking for bulk pricing or dealership opportunities?</p>
          </div>
          <div className="flex gap-3">
            <Link href="/business/request-a-quote" className="px-4 py-2 bg-nvc-blue rounded-lg text-sm font-medium">
              Request a Quote
            </Link>
            <Link href="/contact" className="px-4 py-2 border border-white/30 rounded-lg text-sm font-medium">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
