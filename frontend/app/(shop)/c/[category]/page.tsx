import type { Metadata } from 'next'
import CategoryClient from './CategoryClient'

interface CategoryPageProps {
  params: { category: string }
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const formatted = params.category
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return {
    title: `${formatted} | NVC`,
  }
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return <CategoryClient categorySlug={params.category} />
}
