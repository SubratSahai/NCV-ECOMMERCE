import type { Metadata } from 'next'
import Link from 'next/link'

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const title = params.slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
  return { title: `${title} | NVC Blog` }
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const title = params.slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase())

  return (
    <div className="bg-nvc-grey min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-4xl">
        <nav className="text-xs text-gray-500 mb-4">
          <Link href="/" className="hover:text-nvc-blue">Home</Link> /{' '}
          <Link href="/blog" className="hover:text-nvc-blue">Blog</Link> / {title}
        </nav>

        <article className="bg-white rounded-xl p-6 md:p-10 shadow-sm space-y-6">
          <h1 className="text-3xl md:text-4xl font-manrope font-bold text-nvc-navy">
            {title}
          </h1>
          <div className="p-4 bg-nvc-grey rounded-lg text-sm">
            <p className="font-semibold text-nvc-navy mb-2">Table of Contents</p>
            <ul className="list-disc list-inside space-y-1 text-nvc-blue">
              <li><a href="#overview">1. Overview &amp; Key Considerations</a></li>
              <li><a href="#efficiency">2. Energy Efficiency &amp; Lumen Output</a></li>
              <li><a href="#products">3. Recommended LUCASTA Products</a></li>
            </ul>
          </div>

          <section id="overview" className="space-y-3 text-gray-700 leading-relaxed">
            <h2 className="text-xl font-manrope font-bold text-nvc-navy">
              1. Overview &amp; Key Considerations
            </h2>
            <p>
              Selecting the right electrical and lighting infrastructure requires balancing lumen efficacy, colour rendering index (CRI), ingress protection (IP rating), and surge protection.
            </p>
          </section>

          <section id="efficiency" className="space-y-3 text-gray-700 leading-relaxed">
            <h2 className="text-xl font-manrope font-bold text-nvc-navy">
              2. Energy Efficiency &amp; Lumen Output
            </h2>
            <p>
              Modern LED battens, panel lights, and industrial high-bay fixtures deliver over 100–130 lm/W, significantly lowering operational costs while maintaining uniform illumination.
            </p>
          </section>

          <section id="products" className="pt-4 border-t space-y-3">
            <h2 className="text-xl font-manrope font-bold text-nvc-navy">
              3. Recommended Products
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/c/led-lighting" className="px-4 py-2 bg-nvc-blue text-white rounded-lg text-sm font-medium">
                Shop LED Lighting
              </Link>
              <Link href="/business/request-a-quote" className="px-4 py-2 border border-nvc-navy text-nvc-navy rounded-lg text-sm font-medium">
                Request Project Quote
              </Link>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
