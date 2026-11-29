import type { Metadata } from 'next'
import Link from 'next/link'

export async function generateMetadata({
  params,
}: {
  params: { app: string }
}): Promise<Metadata> {
  const title = params.app.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
  return {
    title: `${title} Lighting & Electrical Solutions | NVC`,
  }
}

export default function ApplicationSolutionPage({
  params,
}: {
  params: { app: string }
}) {
  const appName = params.app
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase())

  return (
    <div className="bg-nvc-grey min-h-screen">
      <div className="bg-nvc-navy text-white py-14">
        <div className="container mx-auto px-4">
          <nav className="text-xs text-white/60 mb-3">
            <Link href="/" className="hover:text-white">Home</Link> / Solutions / {appName}
          </nav>
          <h1 className="text-4xl font-manrope font-bold mb-3">
            {appName} Solutions
          </h1>
          <p className="text-white/80 max-w-2xl">
            Tailored lighting, energy metering, and electrical infrastructure designed specifically for {appName.toLowerCase()} environments.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-manrope font-bold text-lg text-nvc-navy mb-2">
              Recommended Luminaires
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              High-efficiency LED fixtures rated for {appName.toLowerCase()} usage with optimal lux levels.
            </p>
            <Link href="/c/led-lighting" className="text-sm text-nvc-blue font-semibold hover:underline">
              View Products →
            </Link>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-manrope font-bold text-lg text-nvc-navy mb-2">
              Energy Metering
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Precision sub-metering and power quality monitoring for {appName.toLowerCase()} facilities.
            </p>
            <Link href="/c/energy-meters" className="text-sm text-nvc-blue font-semibold hover:underline">
              View Meters →
            </Link>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-manrope font-bold text-lg text-nvc-navy mb-2">
              Custom Project BOQ
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Share your floor plan or project specs for a complete lighting layout and bulk quote.
            </p>
            <Link href="/business/project-enquiry" className="text-sm text-nvc-blue font-semibold hover:underline">
              Submit Project Enquiry →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
