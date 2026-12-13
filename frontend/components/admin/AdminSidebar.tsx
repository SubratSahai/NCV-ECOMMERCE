'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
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
  Award,
  ShieldCheck,
  LogOut,
  ArrowLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/lib/store/authStore'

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
  { href: '/admin/certificates', label: 'Certificates', icon: Award },
  { href: '/admin/account', label: 'Admin ID & Security', icon: ShieldCheck },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const logout = useAuthStore((s) => s.logout)

  const handleLogout = () => {
    logout()
    router.replace('/admin/login')
  }

  return (
    <aside className="w-full lg:w-64 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto shrink-0 bg-nvc-navy text-white p-4 flex flex-col justify-between z-30">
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
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="pt-4 mt-4 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-nvc-gold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-300 hover:text-red-200 hover:bg-white/5 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out of Admin
        </button>
      </div>
    </aside>
  )
}
