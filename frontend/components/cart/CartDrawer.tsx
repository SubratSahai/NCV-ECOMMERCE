'use client'

import { useState } from 'react'
import { useCartStore } from '@/lib/store/cartStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CartItem } from './CartItem'
import Link from 'next/link'
import { X, ShoppingBag, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CartDrawer() {
  const { items, isOpen, closeCart, totalItems, coupon_code, applyCoupon, removeCoupon } =
    useCartStore()
  const [couponInput, setCouponInput] = useState('')

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col',
          'transform transition-transform duration-300'
        )}
        role="dialog"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-nvc-navy text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="font-manrope font-bold text-lg">
              Cart ({totalItems()})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="text-white/80 hover:text-white"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag className="w-16 h-16 text-gray-200" />
              <p className="text-gray-500 font-medium">Your cart is empty</p>
              <p className="text-gray-400 text-sm">
                Add products to get started
              </p>
              <Button onClick={closeCart} variant="navy" asChild>
                <Link href="/c/led-lighting">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t p-4 space-y-3">
            {/* Coupon */}
            <div className="flex gap-2">
              <Input
                placeholder="Enter coupon code"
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
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (couponInput) applyCoupon(couponInput)
                  }}
                >
                  Apply
                </Button>
              )}
            </div>

            {coupon_code && (
              <p className="text-sm text-green-600">
                ✓ Coupon <strong>{coupon_code}</strong> applied
              </p>
            )}

            <div className="text-sm text-gray-500 text-center">
              💡 Prices are on request — our team will confirm after checkout
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={closeCart} asChild>
                <Link href="/cart">View Cart</Link>
              </Button>
              <Button variant="navy" asChild>
                <Link href="/checkout" onClick={closeCart}>
                  Checkout <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
