'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronRight,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  ChevronLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import ProductFilters from '@/components/product/ProductFilters'
import ProductGrid from '@/components/product/ProductGrid'
import CompareTray from '@/components/product/CompareTray'
import { useProducts } from '@/lib/queries/products'
import { useBrands } from '@/lib/queries/categories'
import { cn } from '@/lib/utils'
import type { ProductFilters as ProductFiltersType } from '@/types'

function SearchResultsContent() {
  const searchParams = useSearchParams()
  const q = searchParams.get('q') ?? ''

  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<ProductFiltersType>({
    q,
    sort: 'relevance',
    page: 1,
    limit: 12,
  })

  useEffect(() => {
    setFilters((prev) => ({ ...prev, q, page: 1 }))
  }, [q])

  const { data: brands = [] } = useBrands()
  const { data: productsResponse, isLoading } = useProducts(filters)

  const products = productsResponse?.data ?? []
  const pagination = productsResponse?.pagination

  return (
    <div className="min-h-screen bg-nvc-grey pb-24">
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-500 mb-4">
          <Link href="/" className="hover:text-nvc-blue transition-colors">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-nvc-navy font-medium">Search</span>
        </nav>

        {/* Heading + result count */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h1 className="font-manrope font-bold text-2xl sm:text-3xl text-nvc-navy">
              {q ? (
                <>
                  Search results for &ldquo;<span className="text-nvc-blue">{q}</span>&rdquo;
                </>
              ) : (
                'All Products'
              )}
            </h1>
          </div>
          <p className="text-sm text-gray-500 whitespace-nowrap">
            {pagination ? `${pagination.total} results found` : `${products.length} results found`}
          </p>
        </div>

        {/* 2-col layout */}
        <div className="flex gap-6 items-start">
          <div className="hidden lg:block w-[280px] flex-shrink-0">
            <ProductFilters filters={filters} onChange={setFilters} brands={brands} />
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            {/* Toolbar */}
            <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden gap-1.5"
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </Button>

                <div className="flex items-center gap-2">
                  <label htmlFor="search-sort" className="text-xs text-gray-500 hidden sm:inline">
                    Sort by:
                  </label>
                  <select
                    id="search-sort"
                    value={filters.sort ?? 'relevance'}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        sort: e.target.value as ProductFiltersType['sort'],
                        page: 1,
                      }))
                    }
                    className="text-sm border border-gray-200 rounded-md px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-nvc-blue"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="popular">Most Popular</option>
                    <option value="newest">Newest First</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-nvc-grey p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  className={cn(
                    'p-1.5 rounded-md transition-colors',
                    view === 'grid' ? 'bg-white text-nvc-blue shadow-sm' : 'text-gray-500'
                  )}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className={cn(
                    'p-1.5 rounded-md transition-colors',
                    view === 'list' ? 'bg-white text-nvc-blue shadow-sm' : 'text-gray-500'
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            <ProductGrid products={products} isLoading={isLoading} view={view} />

            {pagination && pagination.total_pages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <span className="text-sm text-gray-600 px-3">
                  Page {pagination.page} of {pagination.total_pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.total_pages}
                  onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-white rounded-t-2xl overflow-y-auto p-4 z-50">
            <div className="flex items-center justify-between mb-3 pb-2 border-b">
              <span className="font-manrope font-semibold text-base text-nvc-navy">
                Filter Results
              </span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-gray-500 hover:text-gray-800"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ProductFilters filters={filters} onChange={setFilters} brands={brands} />
            <div className="sticky bottom-0 bg-white pt-3 pb-1 border-t mt-4">
              <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                Show Results ({pagination?.total ?? products.length})
              </Button>
            </div>
          </div>
        </div>
      )}

      <CompareTray />
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-12">Loading search...</div>}>
      <SearchResultsContent />
    </Suspense>
  )
}
