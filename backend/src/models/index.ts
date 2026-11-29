// Core TypeScript interfaces for the NVC E-Commerce platform

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role_id: string;
  is_active: number;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

export interface Permission {
  id: string;
  role_id: string;
  resource: string;
  action: string;
}

export interface Customer {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone?: string;
  gst_number?: string;
  company_name?: string;
  customer_type: 'retail' | 'dealer' | 'oem' | 'project';
  is_active: number;
  is_verified: number;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  customer_id: string;
  label?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: number;
  created_at: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  description?: string;
  website?: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  parent_id?: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  sort_order: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryTree extends Category {
  children: CategoryTree[];
}

export interface Product {
  id: string;
  brand_id: string;
  category_id: string;
  vendor_id?: string;
  name: string;
  slug: string;
  sku?: string;
  description?: string;
  short_description?: string;
  price: number | null;
  mrp: number | null;
  placeholder_price: number;
  wattage?: number;
  voltage?: string;
  ip_rating?: string;
  colour_temp?: string;
  lumens?: number;
  beam_angle?: number;
  application?: string;
  material?: string;
  certifications?: string;
  warranty_months?: number;
  is_active: number;
  is_featured: number;
  meta_title?: string;
  meta_description?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  sku?: string;
  price: number | null;
  mrp: number | null;
  attributes: string; // JSON
  is_active: number;
  created_at: string;
}

export interface ProductSpecification {
  id: string;
  product_id: string;
  key: string;
  value: string;
  sort_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt?: string;
  is_primary: number;
  sort_order: number;
}

export interface Inventory {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  reserved_quantity: number;
  reorder_level: number;
  updated_at: string;
}

export interface Cart {
  id: string;
  customer_id?: string;
  session_id?: string;
  coupon_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount?: number;
  max_uses?: number;
  used_count: number;
  valid_from: string;
  valid_until?: string;
  is_active: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  coupon_id?: string;
  shipping_address_id: string;
  billing_address_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderLine {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  sku?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Payment {
  id: string;
  order_id: string;
  method: string;
  status: 'pending' | 'success' | 'failed' | 'refunded';
  amount: number;
  transaction_id?: string;
  gateway_response?: string;
  created_at: string;
}

export interface Shipment {
  id: string;
  order_id: string;
  carrier?: string;
  tracking_number?: string;
  status: string;
  shipped_at?: string;
  delivered_at?: string;
  created_at: string;
}

export interface Enquiry {
  id: string;
  type: 'bulk_order' | 'rfq' | 'project' | 'dealer' | 'oem' | 'sample' | 'general';
  name: string;
  email: string;
  phone?: string;
  company?: string;
  product_id?: string;
  message: string;
  status: 'new' | 'in_progress' | 'quoted' | 'closed';
  created_at: string;
  updated_at: string;
}

export interface DealerApplication {
  id: string;
  business_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: string;
  gst_number?: string;
  annual_turnover?: string;
  existing_brands?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface BlogPost {
  id: string;
  category_id?: string;
  author_id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  cover_image?: string;
  is_published: number;
  published_at?: string;
  meta_title?: string;
  meta_description?: string;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  customer_id: string;
  rating: number;
  title?: string;
  body?: string;
  is_approved: number;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  customer_id: string;
  order_id?: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
}

export interface Wishlist {
  id: string;
  customer_id: string;
  product_id: string;
  created_at: string;
}

export interface RecentlyViewed {
  id: string;
  customer_id?: string;
  session_id?: string;
  product_id: string;
  viewed_at: string;
}

export interface Banner {
  id: string;
  title: string;
  image_url: string;
  link_url?: string;
  position: string;
  sort_order: number;
  is_active: number;
  starts_at?: string;
  ends_at?: string;
  created_at: string;
}

export interface Newsletter {
  id: string;
  email: string;
  is_active: number;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity: string;
  entity_id: string;
  old_value?: string;
  new_value?: string;
  ip_address?: string;
  created_at: string;
}

// API response types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Auth types
export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  type: 'admin' | 'customer';
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
