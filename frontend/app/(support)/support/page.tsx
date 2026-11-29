import type { Metadata } from 'next'
import Link from 'next/link'
import { Package, HelpCircle, PhoneCall, RotateCcw } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Customer Support | NVC',
}

export default function SupportHubPage() {
  const cards = [
    {
      title: 'Track Your Order',
      desc: 'Check real-time shipment and quote status using your Order ID & mobile.',
      href: '/support/track-order',
      icon: Package,
    },
    {
      title: 'Frequently Asked Questions',
      desc: 'Answers on bulk pricing, GST invoicing, warranty, and delivery.',
      href: '/support/faq',
      icon: HelpCircle,
    },
    {
      title: 'Returns & Warranty',
      desc: 'Request a replacement or warranty service for your NVC / LUCASTA products.',
      href: '/account/returns',
      icon: RotateCcw,
    },
    {
      title: 'Contact Support Desk',
      desc: 'Speak directly with our Pune-based technical and sales specialists.',
      href: '/contact',
      icon: PhoneCall,
    },
  ]

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">
            How Can We Help You?
          </h1>
          <p className="text-gray-600 text-sm">
            Dedicated support for retail buyers, contractors, and enterprise partners.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Link
                key={c.href}
                href={c.href}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4"
              >
                <div className="p-3 rounded-lg bg-blue-50 text-nvc-blue">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-manrope font-bold text-lg text-nvc-navy mb-1">
                    {c.title}
                  </h2>
                  <p className="text-sm text-gray-600">{c.desc}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
