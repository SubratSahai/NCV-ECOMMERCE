import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getStockBadge(status: string): { label: string; color: string } {
  switch (status) {
    case 'in_stock':
      return { label: 'In Stock', color: 'text-green-600 bg-green-50' }
    case 'low_stock':
      return { label: 'Low Stock', color: 'text-orange-600 bg-orange-50' }
    case 'out_of_stock':
      return { label: 'Out of Stock', color: 'text-red-600 bg-red-50' }
    default:
      return { label: status, color: 'text-gray-600 bg-gray-50' }
  }
}

export function getOrderStatusBadge(status: string): { label: string; color: string } {
  const statusMap: Record<string, { label: string; color: string }> = {
    pending: { label: 'Pending', color: 'text-yellow-700 bg-yellow-100' },
    confirmed: { label: 'Confirmed', color: 'text-blue-700 bg-blue-100' },
    processing: { label: 'Processing', color: 'text-purple-700 bg-purple-100' },
    shipped: { label: 'Shipped', color: 'text-indigo-700 bg-indigo-100' },
    delivered: { label: 'Delivered', color: 'text-green-700 bg-green-100' },
    cancelled: { label: 'Cancelled', color: 'text-red-700 bg-red-100' },
    return_requested: { label: 'Return Requested', color: 'text-orange-700 bg-orange-100' },
    returned: { label: 'Returned', color: 'text-gray-700 bg-gray-100' },
  }
  return statusMap[status] ?? { label: status, color: 'text-gray-700 bg-gray-100' }
}

export function buildQueryString(params: Record<string, unknown>): string {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      value.forEach((v) => qs.append(key, String(v)))
    } else {
      qs.set(key, String(value))
    }
  }
  return qs.toString()
}
