'use client'

import { Suspense, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useQueries } from '@tanstack/react-query'
import { X, ShoppingCart, ChevronRight, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/lib/api'
import { useCartStore } from '@/lib/store/cartStore'
import { useCompareStore } from '@/lib/store/compareStore'
import type { ApiResponse, Product } from '@/types'

function ComparePageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const addToCart = useCartStore((s) => s.addItem)
  const { removeItem: removeFromCompareStore } = useCompareStore()

  const idsParam = searchParams.get('ids') ?? ''
  const productIds = useMemo(
    () =>
      idsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4),
    [idsParam]
  )

  const queries = useQueries({
    queries: productIds.map((id) => ({
      queryKey: ['products', 'compare', id],
      queryFn: async () => {
        const { data } = await api.get<ApiResponse<Product>>(`/products/${id}`)
        return data.data
      },
      enabled: Boolean(id),
    })),
  })

  const isLoading = queries.some((q) => q.isLoading)
  const products = queries
    .map((q) => q.data)
    .filter((p): p is Product => Boolean(p))

  const handleRemove = (id: number) => {
    removeFromCompareStore(id)
    const remaining = productIds.filter((pid) => Number(pid) !== id && pid !== String(id))
    if (remaining.length === 0) {
      router.push('/compare')
    } else {
      router.push(`/compare?ids=${remaining.join(',')}`)
    }
  }

  const handleAddToCart = (product: Product) => {
    addToCart({
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      brand_name: product.brand_name,
      sku: product.sku,
      variant_id: null,
      variant_name: null,
      quantity: 1,
      image_url: product.images?.[0]?.url ?? null,
      stock_status: product.stock_status,
    })
  }

  const attributeRows: { label: string; getValue: (p: Product) => string }[] = [
    { label: 'Brand', getValue: (p) => p.brand_name || '—' },
    { label: 'Wattage', getValue: (p) => (p.wattage ? `${p.wattage}W` : '—') },
    { label: 'IP Rating', getValue: (p) => p.ip_rating || '—' },
    { label: 'Colour Temp', getValue: (p) => p.colour_temperature || '—' },
    { label: 'Application', getValue: (p) => p.application || '—' },
  ]

  return (
    <div className="min-h-screen bg-nvc-grey py-6">
      <div className="container mx-auto px-4 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-500">
          <Link href="/" className="hover:text-nvc-blue transition-colors">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-nvc-navy font-medium">Compare Products</span>
        </nav>

        <div className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-nvc-blue" />
          <h1 className="font-manrope font-bold text-2xl sm:text-3xl text-nvc-navy">
            Product Comparison
          </h1>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: Math.max(productIds.length, 2) }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video w-full rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <h2 className="font-manrope font-semibold text-lg text-nvc-navy mb-2">
              No products selected for comparison
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Select up to 4 products from any category or search page to compare specifications
              side by side.
            </p>
            <Button asChild>
              <Link href="/">Browse Products</Link>
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-x-auto border border-gray-100">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="p-4 text-left align-top w-44 bg-nvc-grey/50 font-manrope font-semibold text-sm text-nvc-navy">
                    Product
                  </th>
                  {products.map((product) => (
                    <th key={product.id} className="p-4 text-left align-top relative min-w-[200px]">
                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        className="absolute top-3 right-3 p-1 rounded-full bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Remove from comparison"
                        aria-label={`Remove ${product.name} from comparison`}
                      >
                        <X className="h-4 w-4" />
                      </button>

                      <Link href={`/p/${product.slug}`} className="block space-y-3 pr-6">
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-nvc-grey">
                          <Image
                            src={
                              product.images?.[0]?.url ??
                              'https://placehold.co/400x300/0B1F3A/FFFFFF?text=NVC'
                            }
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="220px"
                          />
                        </div>
                        <h3 className="font-manrope font-semibold text-sm text-nvc-navy hover:text-nvc-blue line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="text-sm font-bold text-nvc-blue mt-2">Price on Request</p>

                      <Button
                        size="sm"
                        className="w-full mt-3 gap-1.5"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock_status === 'out_of_stock'}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Add to Cart
                      </Button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {attributeRows.map((row) => (
                  <tr key={row.label} className="border-b border-gray-100 last:border-b-0">
                    <td className="p-4 font-medium text-sm text-gray-600 bg-nvc-grey/50">
                      {row.label}
                    </td>
                    {products.map((product) => (
                      <td key={product.id} className="p-4 text-sm text-gray-900">
                        {row.getValue(product)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-12">Loading comparison...</div>}>
      <ComparePageContent />
    </Suspense>
  )
}
