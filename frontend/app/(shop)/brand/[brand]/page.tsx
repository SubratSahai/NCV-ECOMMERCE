import type { Metadata } from 'next'
import Link from 'next/link'

export async function generateMetadata({
  params,
}: {
  params: { brand: string }
}): Promise<Metadata> {
  const brandName = params.brand.replace(/-/g, ' ').toUpperCase()
  return {
    title: `${brandName} Brand Store | NVC`,
    description: `Explore genuine ${brandName} lighting and electrical products at NVC.`,
  }
}

export default function BrandStorePage({ params }: { params: { brand: string } }) {
  const brandName = params.brand.replace(/-/g, ' ').toUpperCase()

  return (
    <div className="bg-nvc-grey min-h-screen">
      <div className="bg-nvc-navy text-white py-14">
        <div className="container mx-auto px-4">
          <p className="text-nvc-gold font-semibold text-sm uppercase tracking-wider mb-2">
            Official Brand Store
          </p>
          <h1 className="text-4xl font-manrope font-bold mb-3">{brandName}</h1>
          <p className="text-white/80 max-w-2xl">
            Engineered for durability, high lumen efficacy, and industrial-grade reliability. Explore the complete {brandName} catalogue.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="bg-white rounded-xl p-8 shadow-sm text-center space-y-4">
          <h2 className="text-2xl font-manrope font-bold text-nvc-navy">
            Explore {brandName} Catalogue
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Browse LED Battens, Bulbs, Panel Lights, Street Lights, Flood Lights, and High Bay Luminaires.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/c/led-lighting"
              className="px-5 py-2.5 rounded-lg bg-nvc-blue text-white font-medium hover:bg-blue-700"
            >
              Browse LED Lighting
            </Link>
            <Link
              href="/business/request-a-quote"
              className="px-5 py-2.5 rounded-lg border border-nvc-navy text-nvc-navy font-medium hover:bg-nvc-grey"
            >
              Request Brand Quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
