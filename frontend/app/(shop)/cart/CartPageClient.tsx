'use client'

import { useCartStore } from '@/lib/store/cartStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CartItem } from '@/components/cart/CartItem'
import Link from 'next/link'
import { ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react'
import { useState } from 'react'

export function CartPageClient() {
  const { items, coupon_code, applyCoupon, removeCoupon, totalItems } = useCartStore()
  const [couponInput, setCouponInput] = useState('')

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-20 h-20 mx-auto text-gray-200 mb-4" />
        <h1 className="text-2xl font-manrope font-bold text-nvc-navy mb-2">
          Your Cart is Empty
        </h1>
        <p className="text-gray-500 mb-6">
          Looks like you haven&apos;t added any products yet.
        </p>
        <Button variant="navy" asChild>
          <Link href="/c/led-lighting">Start Shopping</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-nvc-blue">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-nvc-navy font-medium">Cart</span>
        </nav>

        <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-8">
          Shopping Cart ({totalItems()} items)
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            <div className="flex gap-4">
              <Button variant="outline" asChild>
                <Link href="/c/led-lighting">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Continue Shopping
                </Link>
              </Button>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="font-manrope font-bold text-lg text-nvc-navy mb-4">
                Order Summary
              </h2>

              {(() => {
                const pricedTotal = items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0)
                const hasUnpriced = items.some((i) => i.price == null)
                return (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Items ({totalItems()})</span>
                      <span className="font-medium">
                        {pricedTotal > 0 ? `₹${pricedTotal.toLocaleString('en-IN')}` : 'Price on Request'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery</span>
                      <span className="font-medium text-green-600">
                        {pricedTotal >= 50000 ? 'Free (Above ₹50,000)' : 'Calculated at checkout'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">GST</span>
                      <span className="font-medium">Included in DLP</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between font-bold text-nvc-navy">
                      <span>Total</span>
                      <span>
                        {pricedTotal > 0
                          ? `₹${pricedTotal.toLocaleString('en-IN')}${hasUnpriced ? ' + Quote' : ''}`
                          : 'Price on Request'}
                      </span>
                    </div>
                  </div>
                )
              })()}

              {/* Coupon */}
              <div className="mt-4 space-y-2">
                <label className="text-sm font-medium">Coupon Code</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="text-sm"
                  />
                  {coupon_code ? (
                    <Button variant="outline" size="sm" onClick={removeCoupon}>
                      Remove
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => { if (couponInput) applyCoupon(couponInput) }}
                    >
                      Apply
                    </Button>
                  )}
                </div>
                {coupon_code && (
                  <p className="text-xs text-green-600">✓ Coupon {coupon_code} applied</p>
                )}
              </div>

              <div className="mt-6 p-3 bg-nvc-grey rounded-lg text-xs text-gray-600">
                💡 All prices are on request. Our team will confirm pricing after you proceed to checkout.
              </div>

              <Button variant="navy" className="w-full mt-4" size="lg" asChild>
                <Link href="/checkout">
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>

              <p className="text-xs text-gray-400 text-center mt-3">
                Secure checkout powered by Razorpay
              </p>
            </div>

            {/* Trust badges */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                <div className="flex items-center gap-1">🔒 Secure Payment</div>
                <div className="flex items-center gap-1">📦 Free Shipping on Bulk</div>
                <div className="flex items-center gap-1">↩️ Easy Returns</div>
                <div className="flex items-center gap-1">🏆 Quality Assured</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
