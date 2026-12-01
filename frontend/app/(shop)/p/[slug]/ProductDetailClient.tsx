'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  Truck,
  ShieldCheck,
  BarChart3,
  MessageSquareQuote,
  ShoppingCart,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import ProductGrid from '@/components/product/ProductGrid'
import CompareTray from '@/components/product/CompareTray'
import { useProduct, useRelatedProducts } from '@/lib/queries/products'
import { useCartStore } from '@/lib/store/cartStore'
import { useWishlistStore } from '@/lib/store/wishlistStore'
import { useCompareStore } from '@/lib/store/compareStore'
import { cn, getStockBadge, slugify } from '@/lib/utils'
import type { ProductListItem, ProductVariant } from '@/types'
import { toast } from 'sonner'

interface ProductDetailClientProps {
  slug: string
}

const RECENTLY_VIEWED_KEY = 'nvc-recently-viewed'

export default function ProductDetailClient({ slug }: ProductDetailClientProps) {
  const router = useRouter()
  const { data: product, isLoading } = useProduct(slug)
  const { data: relatedProducts = [], isLoading: relatedLoading } = useRelatedProducts(
    product?.id ?? 0
  )

  const addToCart = useCartStore((s) => s.addItem)
  const { isWishlisted, toggleWishlist } = useWishlistStore()
  const { items: compareItems, addItem: addCompare, removeItem: removeCompare } = useCompareStore()

  const [selectedImageIdx, setSelectedImageIdx] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [pinCode, setPinCode] = useState('')
  const [pinResult, setPinResult] = useState<string | null>(null)
  const [recentlyViewed, setRecentlyViewed] = useState<ProductListItem[]>([])

  // Set default variant when product loads
  useEffect(() => {
    if (product?.variants && product.variants.length > 0 && !selectedVariant) {
      setSelectedVariant(product.variants[0])
    }
  }, [product, selectedVariant])

  // Record recently viewed in localStorage
  useEffect(() => {
    if (!product || typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY)
      const existing: ProductListItem[] = raw ? JSON.parse(raw) : []
      const asListItem: ProductListItem = {
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand_name: product.brand_name,
        category_name: product.category_name,
        sku: product.sku,
        short_description: product.short_description,
        wattage: product.wattage,
        placeholder_price: product.placeholder_price,
        is_featured: product.is_featured,
        is_new: product.is_new,
        is_best_seller: product.is_best_seller,
        stock_status: product.stock_status,
        primary_image: product.images?.[0]?.url ?? null,
        created_at: product.created_at,
      }
      const filtered = existing.filter((item) => item.id !== product.id)
      const updated = [asListItem, ...filtered].slice(0, 8)
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated))
      setRecentlyViewed(filtered.slice(0, 4))
    } catch {
      // ignore storage errors
    }
  }, [product])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Skeleton className="h-5 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-manrope font-bold text-2xl text-nvc-navy mb-2">Product Not Found</h1>
        <p className="text-gray-500 mb-6">The product you are looking for does not exist.</p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    )
  }

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images.map((img) => ({ url: img.url, alt: img.alt || product.name }))
      : [
          {
            url: 'https://placehold.co/600x450/0B1F3A/FFFFFF?text=NVC+Product',
            alt: product.name,
          },
          {
            url: 'https://placehold.co/600x450/2563EB/FFFFFF?text=Side+View',
            alt: `${product.name} side view`,
          },
          {
            url: 'https://placehold.co/600x450/F5F7FA/0B1F3A?text=Specifications',
            alt: `${product.name} specs`,
          },
        ]

  const activeImage = galleryImages[selectedImageIdx] ?? galleryImages[0]
  const wishlisted = isWishlisted(product.id)
  const inCompare = compareItems.some((i) => i.id === product.id)
  const stockBadge = getStockBadge(product.stock_status)

  const handleAddToCart = () => {
    addToCart({
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      brand_name: product.brand_name,
      sku: selectedVariant ? `${product.sku}-${selectedVariant.sku_suffix}` : product.sku,
      variant_id: selectedVariant?.id ?? null,
      variant_name: selectedVariant ? `${selectedVariant.name}: ${selectedVariant.value}` : null,
      quantity,
      price: product.price ?? null,
      mrp: product.mrp ?? null,
      image_url: galleryImages[0]?.url ?? null,
      stock_status: product.stock_status,
    })
  }

  const handleBuyNow = () => {
    handleAddToCart()
    router.push('/checkout')
  }

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(pinCode.trim())) {
      setPinResult('Please enter a valid 6-digit PIN code.')
      return
    }
    setPinResult('Deliverable in 3-5 days')
  }

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url })
      } catch {
        // user cancelled
      }
    } else if (navigator.clipboard && url) {
      await navigator.clipboard.writeText(url)
      toast.success('Product link copied to clipboard')
    }
  }

  return (
    <div className="min-h-screen bg-nvc-grey pb-24">
      <div className="container mx-auto px-4 py-6 space-y-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-500 flex-wrap">
          <Link href="/" className="hover:text-nvc-blue transition-colors">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link
            href={`/c/${slugify(product.category_name)}`}
            className="hover:text-nvc-blue transition-colors"
          >
            {product.category_name}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-nvc-navy font-medium truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Main 2-col PDP */}
        <div className="bg-white rounded-2xl p-6 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ProductGallery */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-nvc-grey border border-gray-100">
              <Image
                src={activeImage.url}
                alt={activeImage.alt}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    'relative h-20 w-24 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all',
                    selectedImageIdx === idx
                      ? 'border-nvc-blue ring-2 ring-nvc-blue/20'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* ProductBuyBox */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={`/search?q=${encodeURIComponent(product.brand_name)}`}
                className="text-xs font-semibold uppercase tracking-wider text-nvc-blue hover:underline"
              >
                {product.brand_name}
              </Link>
              <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', stockBadge.color)}>
                {stockBadge.label}
              </span>
            </div>

            <h1 className="font-manrope font-bold text-2xl sm:text-3xl text-nvc-navy">
              {product.name}
            </h1>

            <p className="text-sm text-gray-500">
              SKU:{' '}
              <span className="font-mono text-gray-700">
                {selectedVariant ? `${product.sku}-${selectedVariant.sku_suffix}` : product.sku}
              </span>
            </p>

            <div className="py-2 border-y border-gray-100">
              {product.price != null ? (
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl font-bold text-nvc-navy">
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </span>
                  {product.mrp != null && product.mrp > product.price && (
                    <>
                      <span className="text-sm text-gray-400 line-through">
                        MRP ₹{Number(product.mrp).toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                        Save {Math.round(((product.mrp - product.price) / product.mrp) * 100)}%
                      </span>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-2xl font-bold text-nvc-blue">Price on Request</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                DLP inclusive of GST &middot; Free delivery above ₹50,000 &middot;{' '}
                {product.warranty_months
                  ? `${product.warranty_months / 12} Year${product.warranty_months > 12 ? 's' : ''} Warranty`
                  : 'Piece-to-piece replacement'}
              </p>
            </div>

            {product.short_description && (
              <p className="text-sm text-gray-600 leading-relaxed">{product.short_description}</p>
            )}

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-800">
                  Select Variant:{' '}
                  <span className="text-nvc-navy font-semibold">
                    {selectedVariant?.value}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant?.id === variant.id
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-sm border transition-colors',
                          active
                            ? 'bg-nvc-blue text-white border-nvc-blue'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-nvc-blue'
                        )}
                      >
                        {variant.value}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Quantity selector */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-gray-600 hover:text-nvc-navy"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-14 text-center text-sm font-medium focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-gray-600 hover:text-nvc-navy"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                className="flex-1 min-w-[140px] gap-2"
                onClick={handleAddToCart}
                disabled={product.stock_status === 'out_of_stock'}
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>
              <Button
                variant="navy"
                className="flex-1 min-w-[140px]"
                onClick={handleBuyNow}
                disabled={product.stock_status === 'out_of_stock'}
              >
                Buy Now
              </Button>
              <Button variant="outline" className="gap-1.5" asChild>
                <Link href={`/enquiries?product=${encodeURIComponent(product.name)}`}>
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
                    image_url: galleryImages[0]?.url ?? null,
                  })
                }
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to Wishlist'}
              >
                <Heart
                  className={cn(
                    'h-4 w-4',
                    wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
                  )}
                />
              </Button>
            </div>

            {/* Compare & Share */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inCompare}
                  onChange={(e) => {
                    if (e.target.checked) {
                      addCompare({
                        id: product.id,
                        slug: product.slug,
                        name: product.name,
                        image: galleryImages[0]?.url ?? null,
                      })
                    } else {
                      removeCompare(product.id)
                    }
                  }}
                  disabled={!inCompare && compareItems.length >= 4}
                  className="rounded border-gray-300 text-nvc-blue"
                />
                <BarChart3 className="h-4 w-4" />
                Compare this product
              </label>

              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-nvc-blue transition-colors"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </div>

            {/* PIN Checker */}
            <div className="bg-nvc-grey rounded-xl p-4 space-y-2 mt-2">
              <div className="flex items-center gap-2 text-sm font-medium text-nvc-navy">
                <Truck className="h-4 w-4 text-nvc-blue" />
                <span>Check Delivery Availability</span>
              </div>
              <form onSubmit={handleCheckPin} className="flex gap-2">
                <Input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN code"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="bg-white"
                />
                <Button type="submit" variant="navy" size="sm" className="px-4">
                  Check
                </Button>
              </form>
              {pinResult && (
                <p
                  className={cn(
                    'text-xs font-medium flex items-center gap-1',
                    pinResult.startsWith('Deliverable') ? 'text-green-600' : 'text-red-600'
                  )}
                >
                  {pinResult.startsWith('Deliverable') && <Check className="h-3.5 w-3.5" />}
                  {pinResult}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ProductTabs */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto flex-nowrap h-auto p-1 gap-1">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="features">Key Features</TabsTrigger>
              <TabsTrigger value="specs">Technical Specs</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="warranty">Warranty</TabsTrigger>
              <TabsTrigger value="shipping">Shipping &amp; Returns</TabsTrigger>
              <TabsTrigger value="reviews">Customer Reviews</TabsTrigger>
              <TabsTrigger value="faqs">FAQs</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="pt-4 text-sm text-gray-700 leading-relaxed">
              <p>{product.description || product.short_description}</p>
            </TabsContent>

            <TabsContent value="features" className="pt-4">
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                <li>High luminous efficacy and energy-saving LED architecture</li>
                {product.wattage && <li>Rated Power: {product.wattage}W</li>}
                {product.colour_temperature && (
                  <li>Colour Temperature: {product.colour_temperature}</li>
                )}
                {product.ip_rating && <li>Ingress Protection: {product.ip_rating}</li>}
                <li>Surge protection &amp; long operational lifespan</li>
              </ul>
            </TabsContent>

            <TabsContent value="specs" className="pt-4">
              {product.specifications && product.specifications.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <tbody>
                      {product.specifications.map((spec) => (
                        <tr key={spec.id} className="border-b border-gray-100">
                          <th className="text-left py-2.5 px-3 font-medium text-gray-600 bg-nvc-grey/60 w-1/3">
                            {spec.spec_key}
                          </th>
                          <td className="py-2.5 px-3 text-gray-900">
                            {spec.spec_value}
                            {spec.unit ? ` ${spec.unit}` : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Detailed technical specifications are available on request.
                </p>
              )}
            </TabsContent>

            <TabsContent value="applications" className="pt-4 text-sm text-gray-700">
              <p>
                Recommended for:{' '}
                <span className="font-medium text-nvc-navy">
                  {product.application || 'Commercial, Industrial, and Residential Installations'}
                </span>
              </p>
            </TabsContent>

            <TabsContent value="warranty" className="pt-4">
              <div className="flex items-start gap-3 text-sm text-gray-700">
                <ShieldCheck className="h-5 w-5 text-nvc-blue flex-shrink-0 mt-0.5" />
                <p>LUCASTA products come with standard 1-year manufacturer warranty.</p>
              </div>
            </TabsContent>

            <TabsContent value="shipping" className="pt-4 text-sm text-gray-700 space-y-2">
              <p>
                Standard dispatch within 24–48 business hours from our Pune warehouse. Pan-India
                logistics support for both retail and bulk B2B orders.
              </p>
              <p>
                Returns are accepted within 7 days of delivery for unused, undamaged items in
                original packaging.
              </p>
            </TabsContent>

            <TabsContent value="reviews" className="pt-4 text-sm text-gray-500">
              No reviews yet. Be the first to review this product.
            </TabsContent>

            <TabsContent value="faqs" className="pt-4">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="faq-1">
                  <AccordionTrigger>How do I request bulk or project pricing?</AccordionTrigger>
                  <AccordionContent>
                    Click &ldquo;Get a Quote&rdquo; above or submit your requirements via our B2B
                    Enquiry form with your estimated quantity and GST details.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="faq-2">
                  <AccordionTrigger>Is GST invoicing provided?</AccordionTrigger>
                  <AccordionContent>
                    Yes, 100% GST-compliant tax invoices are issued for all B2B and B2C orders.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        {(relatedLoading || relatedProducts.length > 0) && (
          <section className="space-y-4">
            <h2 className="font-manrope font-bold text-xl text-nvc-navy">Related Products</h2>
            <ProductGrid products={relatedProducts} isLoading={relatedLoading} view="grid" />
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-manrope font-bold text-xl text-nvc-navy">Recently Viewed</h2>
            <ProductGrid products={recentlyViewed} isLoading={false} view="grid" />
          </section>
        )}
      </div>

      <CompareTray />
    </div>
  )
}
