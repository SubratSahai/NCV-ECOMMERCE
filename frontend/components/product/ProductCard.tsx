'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Eye, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWishlistStore } from '@/lib/store/wishlistStore'
import { cn, getStockBadge } from '@/lib/utils'
import type { ProductListItem } from '@/types'
import QuickViewModal from './QuickViewModal'

// Simple compare store (local state context is used at page level; here we use a module-level store)
import { useCompareStore } from '@/lib/store/compareStore'

interface ProductCardProps {
  product: ProductListItem
}

export default function ProductCard({ product }: ProductCardProps) {
  const [showQuickView, setShowQuickView] = useState(false)
  const [imageHovered, setImageHovered] = useState(false)

  const { isWishlisted, toggleWishlist } = useWishlistStore()
  const { items: compareItems, addItem: addCompare, removeItem: removeCompare } = useCompareStore()

  const wishlisted = isWishlisted(product.id)
  const inCompare = compareItems.some((i) => i.id === product.id)
  const stockBadge = getStockBadge(product.stock_status)

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    toggleWishlist({
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      brand_name: product.brand_name,
      image_url: product.primary_image,
    })
  }

  const handleCompare = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      addCompare({ id: product.id, slug: product.slug, name: product.name, image: product.primary_image })
    } else {
      removeCompare(product.id)
    }
  }

  return (
    <>
      <div className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 flex flex-col animate-fade-in-up">
        {/* Image area */}
        <div
          className="relative aspect-video overflow-hidden bg-nvc-grey"
          onMouseEnter={() => setImageHovered(true)}
          onMouseLeave={() => setImageHovered(false)}
        >
          <Link href={`/p/${product.slug}`}>
            <Image
              src={product.primary_image ?? 'https://placehold.co/400x300/0B1F3A/FFFFFF?text=NVC'}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </Link>

          {/* Quick View overlay */}
          {imageHovered && (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity duration-200">
              <Button
                size="sm"
                variant="secondary"
                className="gap-1.5"
                onClick={() => setShowQuickView(true)}
              >
                <Eye className="h-4 w-4" />
                Quick View
              </Button>
            </div>
          )}

          {/* Top-left badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.is_new && (
              <span className="bg-nvc-blue text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                New
              </span>
            )}
            {product.is_best_seller && (
              <span className="bg-nvc-gold text-nvc-navy text-[10px] font-semibold px-2 py-0.5 rounded-full">
                Best Seller
              </span>
            )}
            {product.stock_status === 'low_stock' && (
              <span className="bg-orange-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                Low Stock
              </span>
            )}
          </div>

          {/* Top-right wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart
              className={cn('h-4 w-4 transition-colors', wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400')}
            />
          </button>
        </div>

        {/* Content */}
        <div className="p-3 flex flex-col flex-1 gap-1.5">
          {/* Brand badge */}
          <span className="inline-block bg-nvc-grey text-gray-600 text-xs px-2 py-0.5 rounded-full w-fit">
            {product.brand_name}
          </span>

          {/* Product name */}
          <Link href={`/p/${product.slug}`}>
            <h3 className="font-manrope font-semibold text-sm text-gray-900 line-clamp-2 hover:text-nvc-blue transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Wattage/specs */}
          {product.wattage && (
            <p className="text-xs text-gray-500">{product.wattage}W</p>
          )}

          {/* Price */}
          {product.price != null ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-nvc-navy font-bold text-base">
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
              {product.mrp != null && product.mrp > product.price && (
                <>
                  <span className="text-xs text-gray-400 line-through">
                    ₹{Number(product.mrp).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] font-semibold text-green-700 bg-green-50 px-1.5 py-0.5 rounded">
                    {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                  </span>
                </>
              )}
            </div>
          ) : (
            <p className="text-nvc-blue font-semibold text-sm">Price on Request</p>
          )}

          {/* Stock badge */}
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full w-fit', stockBadge.color)}>
            {stockBadge.label}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-2 mt-auto pt-2">
            <Button size="sm" className="flex-1 text-xs" asChild>
              <Link href={`/p/${product.slug}`}>
                {product.price != null ? 'View & Order' : 'Get a Quote'}
              </Link>
            </Button>
            <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inCompare}
                onChange={handleCompare}
                disabled={!inCompare && compareItems.length >= 4}
                className="rounded"
              />
              <BarChart3 className="h-3.5 w-3.5" />
              Compare
            </label>
          </div>
        </div>
      </div>

      {showQuickView && (
        <QuickViewModal product={product} onClose={() => setShowQuickView(false)} />
      )}
    </>
  )
}
