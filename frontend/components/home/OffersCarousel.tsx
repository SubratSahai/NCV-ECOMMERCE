'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react'
import api from '@/lib/api'

interface OfferBanner {
  id: string
  title: string
  image_url: string
  link_url: string | null
  position: string
}

export default function OffersCarousel() {
  const { data: offers = [] } = useQuery<OfferBanner[]>({
    queryKey: ['home-offers'],
    queryFn: async () => {
      const { data } = await api.get('/banners', { params: { position: 'home_offer' } })
      return data?.data ?? []
    },
  })

  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (offers.length <= 1 || paused) return
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % offers.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [offers.length, paused])

  if (offers.length === 0) return null

  const current = offers[activeIdx % offers.length]

  return (
    <section
      id="offers"
      className="relative w-full overflow-hidden text-white"
      style={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #132f57 60%, #09182e 100%)' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured Offers Carousel"
    >
      <div className="max-w-7xl mx-auto px-6 py-14 md:py-20 min-h-[460px] md:min-h-[540px] flex flex-col justify-center">
        <div
          key={current.id}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center animate-fade-in-up"
        >
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider shadow-md">
              <Sparkles className="w-4 h-4" />
              Featured Offer #{(activeIdx % offers.length) + 1}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-manrope font-bold leading-tight">
              {current.title}
            </h1>

            <p className="text-white/75 text-base md:text-lg max-w-2xl mx-auto lg:mx-0">
              Factory-direct Dealer List Pricing (DLP) inclusive of GST from LUCASTA LED LIGHTS.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
              <Link
                href={current.link_url || '/c/led-lighting'}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                Explore Offer
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/business/bulk-order"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl border-2 border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 font-semibold transition-all duration-200 active:scale-95"
              >
                Bulk Order Enquiry
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-72 h-56 sm:w-80 sm:h-64 md:w-96 md:h-72 rounded-2xl overflow-hidden bg-white shadow-2xl border-4 border-white/20 transition-transform duration-500 hover:scale-[1.03]">
              <Image
                src={current.image_url || '/images/products/panel-conceal-alu.jpg'}
                alt={current.title}
                fill
                className="object-contain p-4"
                sizes="384px"
                priority
              />
            </div>
          </div>
        </div>

        {offers.length > 1 && (
          <div className="flex items-center justify-center gap-2.5 mt-10">
            {offers.map((o, idx) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 active:scale-90 ${
                  idx === activeIdx % offers.length ? 'w-8 bg-[#D4AF37]' : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
                aria-label={`Show offer ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {offers.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setActiveIdx((prev) => (prev - 1 + offers.length) % offers.length)}
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-90"
            aria-label="Previous offer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIdx((prev) => (prev + 1) % offers.length)}
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-90"
            aria-label="Next offer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </section>
  )
}
