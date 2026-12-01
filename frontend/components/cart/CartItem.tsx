'use client'

import { useCartStore } from '@/lib/store/cartStore'
import { useWishlistStore } from '@/lib/store/wishlistStore'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'
import Image from 'next/image'
import { X, Minus, Plus, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CartItem as CartItemType } from '@/types'

export function CartItem({ item }: { item: CartItemType }) {
  const { updateQuantity, removeItem } = useCartStore()

  return (
    <div className="flex gap-3 py-4 border-b">
      <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-nvc-grey">
        <Image
          src={item.image_url ?? 'https://placehold.co/80x80/0B1F3A/FFFFFF?text=NVC'}
          alt={item.product_name}
          fill
          className="object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">{item.brand_name}</p>
        <Link
          href={`/p/${item.product_slug}`}
          className="text-sm font-medium text-nvc-navy hover:text-nvc-blue line-clamp-2"
        >
          {item.product_name}
        </Link>
        {item.variant_name && (
          <p className="text-xs text-gray-400 mt-0.5">{item.variant_name}</p>
        )}
        {item.price != null ? (
          <p className="text-sm font-semibold text-nvc-navy mt-1">
            ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}{' '}
            <span className="text-xs font-normal text-gray-400">
              (₹{Number(item.price).toLocaleString('en-IN')} each)
            </span>
          </p>
        ) : (
          <p className="text-sm font-semibold text-nvc-blue mt-1">Price on Request</p>
        )}
        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center border rounded-md">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="p-1 hover:bg-gray-100 rounded-l-md"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-2 text-sm font-medium min-w-[2rem] text-center">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="p-1 hover:bg-gray-100 rounded-r-md"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
      <button
        onClick={() => removeItem(item.id)}
        className="text-gray-400 hover:text-red-500 transition-colors h-fit"
        aria-label={`Remove ${item.product_name}`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
