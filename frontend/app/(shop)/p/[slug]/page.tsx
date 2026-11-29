import type { Metadata } from 'next'
import ProductDetailClient from './ProductDetailClient'

interface ProductPageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const formatted = params.slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return {
    title: `${formatted} | NVC`,
    description: `View specifications, technical details, and request a quote for ${formatted} from NVC.`,
  }
}

export default function ProductPage({ params }: ProductPageProps) {
  return <ProductDetailClient slug={params.slug} />
}
