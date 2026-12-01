'use client'

import { Skeleton } from '@/components/ui/skeleton'
import Image from 'next/image'
import Link from 'next/link'
import type { ProductListItem } from '@/types'
import ProductCard from './ProductCard'
import { cn, getStockBadge } from '@/lib/utils'

interface ProductGridProps {
  products: ProductListItem[]
  isLoading: boolean
  view: 'grid' | 'list'
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm">
      <Skeleton className="aspect-video w-full" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-16 rounded-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-full mt-2" />
      </div>
    </div>
  )
}

function ProductListRow({ product }: { product: ProductListItem }) {
  const stockBadge = getStockBadge(product.stock_status)
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex gap-4 p-3">
      <Link href={`/p/${product.slug}`} className="relative h-28 w-40 flex-shrink-0 rounded-lg overflow-hidden bg-nvc-grey">
        <Image
          src={product.primary_image ?? 'https://placehold.co/400x300/0B1F3A/FFFFFF?text=NVC'}
          alt={product.name}
          fill
          className="object-cover"
          sizes="160px"
        />
      </Link>
      <div className="flex flex-col flex-1 min-w-0 gap-1">
        <span className="inline-block bg-nvc-grey text-gray-600 text-xs px-2 py-0.5 rounded-full w-fit">
          {product.brand_name}
        </span>
        <Link href={`/p/${product.slug}`}>
          <h3 className="font-manrope font-semibold text-sm text-gray-900 hover:text-nvc-blue transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        {product.wattage && <p className="text-xs text-gray-500">{product.wattage}W</p>}
        {product.price != null ? (
          <div className="flex items-baseline gap-2">
            <span className="text-nvc-navy font-bold text-base">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            {product.mrp != null && product.mrp > product.price && (
              <span className="text-xs text-gray-400 line-through">
                ₹{Number(product.mrp).toLocaleString('en-IN')}
              </span>
            )}
          </div>
        ) : (
          <p className="text-nvc-blue font-semibold text-sm">Price on Request</p>
        )}
        <div className="flex items-center gap-3 mt-auto">
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', stockBadge.color)}>
            {stockBadge.label}
          </span>
          <Link
            href={`/p/${product.slug}`}
            className="text-xs bg-nvc-blue text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors"
          >
            {product.price != null ? 'View & Order' : 'Get a Quote'}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function ProductGrid({ products, isLoading, view }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="font-manrope font-semibold text-lg text-gray-700 mb-2">No products found</h3>
        <p className="text-sm text-gray-500 max-w-xs">
          Try adjusting your filters or search terms to find what you are looking for.
        </p>
      </div>
    )
  }

  if (view === 'list') {
    return (
      <div className="flex flex-col gap-3">
        {products.map((product) => (
          <ProductListRow key={product.id} product={product} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
