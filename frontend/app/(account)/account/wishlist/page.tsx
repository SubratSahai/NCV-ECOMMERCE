'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useWishlistStore } from '@/lib/store/wishlistStore'
import { Button } from '@/components/ui/button'
import { Heart, Trash2 } from 'lucide-react'

export default function AccountWishlistPage() {
  const { items, removeItem } = useWishlistStore()

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h1 className="text-2xl font-manrope font-bold text-nvc-navy mb-6">
        My Wishlist ({items.length})
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-600 font-medium">Your wishlist is empty</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">
            Save products you want to compare or quote later.
          </p>
          <Button variant="navy" asChild>
            <Link href="/c/led-lighting">Explore Products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.product_id}
              className="border rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-video bg-nvc-grey">
                <Image
                  src={
                    item.image_url ??
                    'https://placehold.co/400x300/0B1F3A/FFFFFF?text=NVC'
                  }
                  alt={item.product_name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500">{item.brand_name}</p>
                  <Link
                    href={`/p/${item.product_slug}`}
                    className="font-manrope font-semibold text-sm text-nvc-navy hover:text-nvc-blue line-clamp-2"
                  >
                    {item.product_name}
                  </Link>
                  <p className="text-xs font-semibold text-nvc-blue mt-1">
                    Price on Request
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="navy" className="flex-1" asChild>
                    <Link href={`/p/${item.product_slug}`}>View</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeItem(item.product_id)}
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
