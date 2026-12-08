'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  MessageSquare,
  Image as ImageIcon,
  Sparkles,
  Tag,
  FileText,
  Settings,
  MapPin,
  ArrowLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const adminLinks = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/enquiries', label: 'Bulk Orders & Dealers', icon: MessageSquare },
  { href: '/admin/offers', label: 'Offers Carousel', icon: Sparkles },
  { href: '/admin/banners', label: 'All Banners', icon: ImageIcon },
  { href: '/admin/coupons', label: 'Coupons', icon: Tag },
  { href: '/admin/blog', label: 'Blog Editor', icon: FileText },
  { href: '/admin/settings', label: 'Site Content & Policies', icon: Settings },
  { href: '/admin/pincodes', label: 'Delivery PINs', icon: MapPin },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-full lg:w-64 bg-nvc-navy text-white min-h-screen p-4 flex flex-col justify-between">
      <div>
        <div className="px-3 py-4 border-b border-white/10 mb-4">
          <p className="font-manrope font-bold text-xl text-nvc-gold">NVC Admin</p>
          <p className="text-xs text-white/60">Control Center</p>
        </div>

        <nav className="space-y-1">
          {adminLinks.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-nvc-blue text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-nvc-gold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </Link>
      </div>
    </aside>
  )
}
