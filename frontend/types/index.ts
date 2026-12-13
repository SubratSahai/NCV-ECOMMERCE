// Product types
export interface Product {
  id: number
  slug: string
  name: string
  brand_id: number
  brand_name: string
  category_id: number
  category_name: string
  sku: string
  description: string
  short_description: string
  wattage: string | null
  colour_temperature: string | null
  ip_rating: string | null
  application: string | null
  price?: number | null
  mrp?: number | null
  warranty_months?: number | null
  placeholder_price: boolean
  is_featured: boolean
  is_new: boolean
  is_best_seller: boolean
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock'
  images: ProductImage[]
  variants: ProductVariant[]
  specifications: ProductSpec[]
  created_at: string
  updated_at: string
}

export interface ProductImage {
  id: number
  product_id: number
  url: string
  alt: string
  sort_order: number
}

export interface ProductVariant {
  id: number
  product_id: number
  name: string
  value: string
  sku_suffix: string
}

export interface ProductSpec {
  id: number
  product_id: number
  spec_key: string
  spec_value: string
  unit: string | null
}

export interface ProductListItem {
  id: number
  slug: string
  name: string
  brand_name: string
  category_name: string
  sku: string
  short_description: string
  wattage: string | null
  price?: number | null
  mrp?: number | null
  warranty_months?: number | null
  placeholder_price: boolean
  is_featured: boolean
  is_new: boolean
  is_best_seller: boolean
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock'
  primary_image: string | null
  created_at: string
}

// Category types
export interface Category {
  id: number
  slug: string
  name: string
  description: string
  parent_id: number | null
  image_url: string | null
  icon: string | null
  sort_order: number
  children?: Category[]
}

// Brand types
export interface Brand {
  id: number
  slug: string
  name: string
  description: string
  logo_url: string | null
  website: string | null
  country: string | null
}

// Cart types
export interface CartItem {
  id: string
  product_id: number
  product_slug: string
  product_name: string
  brand_name: string
  sku: string
  variant_id: number | null
  variant_name: string | null
  quantity: number
  price?: number | null
  mrp?: number | null
  image_url: string | null
  stock_status: string
}

export interface Cart {
  items: CartItem[]
  coupon_code: string | null
  coupon_discount: number
}

// Order types
export interface Order {
  id: number
  order_number: string
  status: OrderStatus
  customer_id: number
  shipping_address: Address
  billing_address: Address
  gst_number: string | null
  company_name: string | null
  items: OrderItem[]
  subtotal: number
  discount: number
  shipping_fee: number
  total: number
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
  payment_method: string | null
  payment_transaction_id?: string | null
  awb_code?: string | null
  courier_name?: string | null
  tracking_url?: string | null
  shipment_status?: string | null
  created_at: string
  updated_at: string
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned'

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  product_name: string
  sku: string
  variant_name: string | null
  quantity: number
  price?: number | null
  mrp?: number | null
  image_url: string | null
}

// Address types
export interface Address {
  id?: number
  full_name: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
  country: string
  is_default?: boolean
}

// Customer / Auth types
export interface Customer {
  id: number
  email: string
  full_name: string
  phone: string | null
  is_verified: boolean
  created_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
}

// Enquiry types
export interface EnquiryPayload {
  type: 'rfq' | 'bulk_order' | 'dealer_application' | 'project_enquiry' | 'contact' | 'sample_request'
  name: string
  email: string
  phone: string
  company?: string
  message: string
  products?: string
  quantity?: string
  gst_number?: string
  city?: string
}

// Blog types
export interface BlogPost {
  id: number
  slug: string
  title: string
  excerpt: string
  content: string
  author: string
  cover_image: string | null
  category: string
  tags: string[]
  published_at: string
  read_time: number
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    total: number
    page: number
    limit: number
    total_pages: number
  }
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

// Filter types for product listing
export interface ProductFilters {
  brand?: string[]
  category?: string
  wattages?: number[]
  min_wattage?: number
  max_wattage?: number
  colour_temperature?: string[]
  ip_rating?: string[]
  application?: string[]
  in_stock?: boolean
  sort?: 'relevance' | 'popular' | 'price_asc' | 'price_desc' | 'newest' | 'top_rated'
  page?: number
  limit?: number
  q?: string
}

// Wishlist
export interface WishlistItem {
  product_id: number
  product_slug: string
  product_name: string
  brand_name: string
  image_url: string | null
  added_at: string
}

// Admin analytics
export interface AnalyticsData {
  total_orders: number
  total_enquiries: number
  total_customers: number
  total_products: number
  recent_orders: Order[]
  recent_enquiries: EnquiryPayload[]
}
