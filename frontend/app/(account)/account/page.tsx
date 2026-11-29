'use client'

import Link from 'next/link'
import { useAuthStore } from '@/lib/store/authStore'
import { useWishlistStore } from '@/lib/store/wishlistStore'
import { useCartStore } from '@/lib/store/cartStore'
import { Package, Heart, ShoppingBag, MapPin } from 'lucide-react'

export default function AccountDashboardPage() {
  const { customer } = useAuthStore()
  const wishlistCount = useWishlistStore((s) => s.count())
  const cartCount = useCartStore((s) => s.totalItems())

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
          Welcome{customer?.full_name ? `, ${customer.full_name}` : ''}!
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your orders, saved addresses, wishlist, and quote requests from your NVC dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/account/orders"
          className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 rounded-lg bg-blue-50 text-nvc-blue">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Orders &amp; Quotes</p>
            <p className="text-xl font-bold text-nvc-navy">View History</p>
          </div>
        </Link>

        <Link
          href="/account/wishlist"
          className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 rounded-lg bg-red-50 text-red-500">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Wishlist</p>
            <p className="text-xl font-bold text-nvc-navy">{wishlistCount} Saved</p>
          </div>
        </Link>

        <Link
          href="/cart"
          className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 rounded-lg bg-amber-50 text-nvc-gold">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Active Cart</p>
            <p className="text-xl font-bold text-nvc-navy">{cartCount} Items</p>
          </div>
        </Link>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-manrope font-bold text-lg text-nvc-navy">
            Saved Addresses
          </h2>
          <Link
            href="/account/addresses"
            className="text-sm text-nvc-blue font-medium hover:underline flex items-center gap-1"
          >
            <MapPin className="w-4 h-4" /> Manage Addresses
          </Link>
        </div>
        <p className="text-sm text-gray-500">
          Keep your shipping and GST billing addresses ready for faster checkout and quote requests.
        </p>
      </div>
    </div>
  )
}
