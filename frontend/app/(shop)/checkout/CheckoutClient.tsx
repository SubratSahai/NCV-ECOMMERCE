'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/lib/store/cartStore'
import { useAuthStore } from '@/lib/store/authStore'
import { usePlaceOrder } from '@/lib/queries/orders'
import { CheckoutSteps } from '@/components/checkout/CheckoutSteps'
import { AddressForm } from '@/components/checkout/AddressForm'
import { GSTForm } from '@/components/checkout/GSTForm'
import { PaymentSection } from '@/components/checkout/PaymentSection'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle2, ShoppingBag, Truck } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { formatINR } from '@/lib/utils'
import { runRazorpayCheckoutForOrder } from '@/lib/razorpay'
import type { Address } from '@/types'

export function CheckoutClient() {
  const { items, coupon_code, clearCart, totalItems } = useCartStore()
  const { customer, isAuthenticated } = useAuthStore()
  const placeOrder = usePlaceOrder()
  const [step, setStep] = useState(1)
  const [contact, setContact] = useState({
    email: customer?.email ?? '',
    phone: customer?.phone ?? '',
    name: customer?.full_name ?? '',
  })
  const [shippingAddress, setShippingAddress] = useState<Address | null>(null)
  const [gstData, setGstData] = useState({
    requiresGst: false,
    gstNumber: '',
    companyName: '',
  })
  const [orderNumber, setOrderNumber] = useState('')
  const [pendingOrder, setPendingOrder] = useState<{ id: string; order_number: string } | null>(null)
  const [paymentRef, setPaymentRef] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentConfig, setPaymentConfig] = useState<{
    razorpay_enabled: boolean
    mode?: 'test' | 'live'
  }>({ razorpay_enabled: false })
  const [serviceability, setServiceability] = useState<{
    serviceable?: boolean
    estimated_days?: number | null
    lowest_rate?: number | null
    recommended_courier?: { courier_name?: string } | null
  } | null>(null)

  const subtotal = +items
    .reduce((sum, item) => sum + Number(item.price ?? 0) * item.quantity, 0)
    .toFixed(2)
  const shippingFee = subtotal <= 0 || subtotal >= 50000 ? 0 : 100
  const grandTotal = subtotal <= 0 ? 0 : +(subtotal + shippingFee).toFixed(2)

  useEffect(() => {
    api
      .get('/payments/config')
      .then((res) => {
        if (res.data?.data) setPaymentConfig(res.data.data)
      })
      .catch(() => null)
  }, [])

  useEffect(() => {
    const pin = shippingAddress?.pincode?.trim()
    if (!pin || !/^\d{6}$/.test(pin)) {
      setServiceability(null)
      return
    }
    api
      .get('/delivery/serviceability', { params: { pincode: pin } })
      .then((res) => {
        if (res.data?.data) setServiceability(res.data.data)
      })
      .catch(() => null)
  }, [shippingAddress?.pincode])

  if (items.length === 0 && step < 5) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h1 className="text-2xl font-manrope font-bold text-nvc-navy mb-2">
          Your Cart is Empty
        </h1>
        <p className="text-gray-500 mb-6">Add products before proceeding to checkout.</p>
        <Button variant="navy" asChild>
          <Link href="/c/led-lighting">Browse Products</Link>
        </Button>
      </div>
    )
  }

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contact.email || !contact.phone) {
      toast.error('Please enter both email and phone number')
      return
    }
    setStep(2)
  }

  const handleCompleteOrder = async (method: 'razorpay' | 'quote_request') => {
    if (!isAuthenticated) {
      toast.error('Please sign in to place your order so it appears in My Orders')
      return
    }
    if (!shippingAddress) {
      toast.error('Please complete your shipping address')
      setStep(2)
      return
    }
    setIsSubmitting(true)
    try {
      let activeOrderId = pendingOrder?.id
      let activeOrderNumber = pendingOrder?.order_number

      if (!activeOrderId) {
        const order = await placeOrder.mutateAsync({
          shipping_address: {
            full_name: shippingAddress.full_name || contact.name || 'Customer',
            phone: shippingAddress.phone || contact.phone,
            address_line1: shippingAddress.line1,
            address_line2: shippingAddress.line2 || undefined,
            city: shippingAddress.city,
            state: shippingAddress.state,
            pincode: shippingAddress.pincode,
          },
          items: items.map((item) => ({
            product_id: String(item.product_id),
            variant_id: item.variant_id ? String(item.variant_id) : undefined,
            product_name: item.product_name,
            sku: item.sku,
            quantity: item.quantity,
            unit_price: item.price ?? null,
          })),
          notes: [
            `Payment Method: ${method}`,
            coupon_code ? `Coupon: ${coupon_code}` : null,
            gstData.requiresGst ? `GSTIN: ${gstData.gstNumber} (${gstData.companyName})` : null,
          ]
            .filter(Boolean)
            .join(' | '),
        })
        activeOrderId = String(order.id)
        activeOrderNumber = order.order_number
        setPendingOrder({ id: activeOrderId, order_number: activeOrderNumber })
      }

      if (method === 'razorpay' && grandTotal > 0) {
        try {
          const { paymentId } = await runRazorpayCheckoutForOrder({
            orderId: activeOrderId,
            orderNumber: activeOrderNumber!,
            prefill: {
              name: shippingAddress.full_name || contact.name,
              email: contact.email,
              contact: shippingAddress.phone || contact.phone,
            },
            onDismiss: () => {
              toast.warning(
                `Order ${activeOrderNumber} saved as pending payment. Click Pay again or retry from My Orders anytime.`
              )
            },
          })
          setPaymentRef(paymentId)
          setOrderNumber(activeOrderNumber!)
          setPendingOrder(null)
          clearCart()
          setStep(5)
          toast.success('Payment verified & order confirmed!')
        } catch (err: unknown) {
          if ((err as Error)?.message !== 'PAYMENT_DISMISSED') {
            throw err
          }
        }
        return
      }

      setOrderNumber(activeOrderNumber!)
      setPendingOrder(null)
      clearCart()
      setStep(5)
      toast.success('Order placed successfully!')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error)?.message ||
        'Failed to place order. Please try again.'
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy text-center mb-6">
          Checkout
        </h1>

        {!isAuthenticated && step < 5 && (
          <div className="max-w-3xl mx-auto mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-sm text-amber-900">
              Please <strong>sign in</strong> to your customer account to place an order and track it in <strong>My Orders</strong>.
            </p>
            <Button size="sm" variant="navy" asChild>
              <Link href="/auth/login">Sign In Now</Link>
            </Button>
          </div>
        )}

        <CheckoutSteps currentStep={step} />

        {step === 5 ? (
          <div className="max-w-xl mx-auto bg-white rounded-xl p-8 shadow-sm text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto" />
            <h2 className="text-2xl font-manrope font-bold text-nvc-navy">
              Thank You! Your Request is Confirmed
            </h2>
            <p className="text-gray-600">
              Reference Number: <strong className="text-nvc-navy">{orderNumber}</strong>
            </p>
            {paymentRef && (
              <p className="text-sm text-emerald-700 font-medium">
                Razorpay Transaction ID: <span className="font-mono">{paymentRef}</span>
              </p>
            )}
            <p className="text-sm text-gray-500">
              {paymentRef
                ? `Your online payment has been verified and confirmation has been sent to ${contact.email}. Dispatch tracking will appear in My Orders once shipped.`
                : `Our sales & fulfillment team has received your order details and will send a formal confirmation & quote to ${contact.email}.`}
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Button variant="outline" asChild>
                <Link href="/account/orders">View My Orders</Link>
              </Button>
              <Button variant="navy" asChild>
                <Link href="/">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
              {step === 1 && (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h2 className="text-xl font-manrope font-bold text-nvc-navy mb-4">
                    1. Contact Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact-name">Full Name</Label>
                      <Input
                        id="contact-name"
                        value={contact.name}
                        onChange={(e) => setContact({ ...contact, name: e.target.value })}
                        placeholder="Your Name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact-phone">Mobile Number *</Label>
                      <Input
                        id="contact-phone"
                        required
                        value={contact.phone}
                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                        placeholder="9876543210"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="contact-email">Email Address *</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      required
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      placeholder="you@company.com"
                    />
                  </div>
                  <Button type="submit" variant="navy">
                    Continue to Shipping
                  </Button>
                </form>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-xl font-manrope font-bold text-nvc-navy mb-4">
                    2. Shipping Address
                  </h2>
                  <AddressForm
                    defaultValues={shippingAddress ?? undefined}
                    contactName={contact.name}
                    contactPhone={contact.phone}
                    onSubmit={(addr) => {
                      setShippingAddress(addr)
                      setStep(3)
                    }}
                    submitLabel="Continue to Billing & GST"
                  />
                  <Button
                    variant="ghost"
                    className="mt-2"
                    onClick={() => setStep(1)}
                  >
                    Back to Contact
                  </Button>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="text-xl font-manrope font-bold text-nvc-navy mb-4">
                    3. Billing &amp; GST Details
                  </h2>
                  <GSTForm
                    onBack={() => setStep(2)}
                    onNext={(data) => {
                      setGstData(data)
                      setStep(4)
                    }}
                  />
                </div>
              )}

              {step === 4 && (
                <div>
                  <h2 className="text-xl font-manrope font-bold text-nvc-navy mb-4">
                    4. Payment &amp; Confirmation
                  </h2>
                  <PaymentSection
                    onBack={() => setStep(3)}
                    onComplete={handleCompleteOrder}
                    isSubmitting={isSubmitting}
                    canPayOnline={grandTotal > 0}
                    totalAmount={grandTotal}
                    razorpayEnabled={paymentConfig.razorpay_enabled}
                    razorpayMode={paymentConfig.mode}
                  />
                </div>
              )}
            </div>

            {/* Sticky Order Summary */}
            <div className="bg-white rounded-xl p-6 shadow-sm h-fit sticky top-24">
              <h3 className="font-manrope font-bold text-lg text-nvc-navy mb-4">
                Order Summary ({totalItems()} items)
              </h3>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm border-b pb-2">
                    <div className="pr-2">
                      <p className="font-medium text-nvc-navy line-clamp-1">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-nvc-blue font-medium whitespace-nowrap">
                      {item.price && item.price > 0
                        ? formatINR(item.price * item.quantity)
                        : 'Price on Request'}
                    </span>
                  </div>
                ))}
              </div>
              {coupon_code && (
                <div className="mt-3 text-xs text-green-600 font-medium">
                  Coupon applied: {coupon_code}
                </div>
              )}
              {serviceability?.serviceable && (
                <div className="mt-3 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                  <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Shiprocket Delivery to {shippingAddress?.pincode}:{' '}
                    {serviceability.estimated_days
                      ? `Est. ${serviceability.estimated_days} days`
                      : 'Serviceable'}
                    {serviceability.recommended_courier?.courier_name
                      ? ` via ${serviceability.recommended_courier.courier_name}`
                      : ''}
                  </span>
                </div>
              )}
              <div className="border-t mt-4 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal (incl. GST)</span>
                  <span>{subtotal > 0 ? formatINR(subtotal) : 'Quote Based'}</span>
                </div>
                {subtotal > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>GST Invoice</span>
                  <span>{gstData.requiresGst ? gstData.gstNumber : 'Standard'}</span>
                </div>
                <div className="flex justify-between font-bold text-nvc-navy text-base pt-2 border-t">
                  <span>Total Payable</span>
                  <span>{grandTotal > 0 ? formatINR(grandTotal) : 'Price on Request'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
