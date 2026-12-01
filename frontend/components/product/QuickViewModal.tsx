'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, ExternalLink, MessageSquareQuote } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useProduct } from '@/lib/queries/products'
import { useWishlistStore } from '@/lib/store/wishlistStore'
import { cn, getStockBadge } from '@/lib/utils'
import type { ProductListItem } from '@/types'

interface QuickViewModalProps {
  product: ProductListItem | null
  onClose: () => void
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { data: fullProduct, isLoading } = useProduct(product?.slug ?? '')
  const { isWishlisted, toggleWishlist } = useWishlistStore()

  if (!product) return null

  const wishlisted = isWishlisted(product.id)
  const stockBadge = getStockBadge(fullProduct?.stock_status ?? product.stock_status)
  const primaryImage =
    fullProduct?.images?.[0]?.url ??
    product.primary_image ??
    'https://placehold.co/400x300/0B1F3A/FFFFFF?text=NVC'

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-manrope text-lg text-nvc-navy pr-6">
            {product.name}
          </DialogTitle>
          <DialogDescription>
            {product.brand_name} &middot; SKU: {product.sku}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-2">
          <div className="relative aspect-video sm:aspect-square rounded-lg overflow-hidden bg-nvc-grey">
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 300px"
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-nvc-grey text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">
                {product.brand_name}
              </span>
              <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', stockBadge.color)}>
                {stockBadge.label}
              </span>
            </div>

            {product.price != null ? (
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-nvc-navy">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
                {product.mrp != null && product.mrp > product.price && (
                  <span className="text-sm text-gray-400 line-through">
                    ₹{Number(product.mrp).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xl font-bold text-nvc-blue">Price on Request</p>
            )}

            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : (
              <div className="text-sm text-gray-600 space-y-1.5">
                <p className="line-clamp-3">
                  {fullProduct?.short_description || product.short_description}
                </p>
                <div className="grid grid-cols-2 gap-1 text-xs pt-2 text-gray-500">
                  {(fullProduct?.wattage || product.wattage) && (
                    <div>
                      <span className="font-medium text-gray-700">Wattage:</span>{' '}
                      {fullProduct?.wattage ?? product.wattage}W
                    </div>
                  )}
                  {fullProduct?.ip_rating && (
                    <div>
                      <span className="font-medium text-gray-700">IP Rating:</span>{' '}
                      {fullProduct.ip_rating}
                    </div>
                  )}
                  {fullProduct?.colour_temperature && (
                    <div className="col-span-2">
                      <span className="font-medium text-gray-700">Colour Temp:</span>{' '}
                      {fullProduct.colour_temperature}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 mt-auto pt-3">
              <div className="flex gap-2">
                <Button className="flex-1 gap-1.5" asChild>
                  <Link href={`/p/${product.slug}?enquiry=quote`} onClick={onClose}>
                    <MessageSquareQuote className="h-4 w-4" />
                    Get a Quote
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    toggleWishlist({
                      product_id: product.id,
                      product_slug: product.slug,
                      product_name: product.name,
                      brand_name: product.brand_name,
                      image_url: product.primary_image,
                    })
                  }
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart
                    className={cn(
                      'h-4 w-4',
                      wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-500'
                    )}
                  />
                </Button>
              </div>

              <Button variant="ghost" className="w-full gap-1.5 text-nvc-navy" asChild>
                <Link href={`/p/${product.slug}`} onClick={onClose}>
                  View Full Details
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
