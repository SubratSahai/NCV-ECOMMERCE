'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Heart,
  ShoppingCart,
  MapPin,
  User,
  ChevronDown,
  LogOut,
  Package,
  Settings,
} from 'lucide-react';
import AnnouncementBar from './AnnouncementBar';
import SearchBar from './SearchBar';
import { useCartStore } from '@/lib/store/cartStore';
import { useWishlistStore } from '@/lib/store/wishlistStore';
import { useAuthStore } from '@/lib/store/authStore';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'All Categories', href: '/search' },
  { label: 'LED Lighting', href: '/c/led-lighting' },
  { label: 'Energy Meters', href: '/c/energy-meters' },
  { label: 'Indoor', href: '/c/indoor' },
  { label: 'Outdoor', href: '/c/outdoor' },
  { label: 'Industrial', href: '/c/industrial' },
  { label: 'Decorative', href: '/c/decorative' },
  { label: 'Accessories', href: '/c/accessories' },
  { label: 'Brands', href: '/brand/lucasta' },
  { label: 'Offers', href: '/search?sort=discount' },
];

export default function Header() {
  const [compact, setCompact] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { customer, logout } = useAuthStore();

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Level 1 — AnnouncementBar scrolls away naturally so the sticky header never changes height */}
      <AnnouncementBar />

      <header
        className={cn(
          'sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md transition-shadow duration-200 border-b border-gray-100',
          compact ? 'shadow-md' : 'shadow-sm'
        )}
      >
        {/* Level 2 — Logo / Search / Actions (fixed h-16 prevents scroll bounce) */}
        <div className="mx-auto max-w-screen-xl px-4 flex items-center gap-4 h-16">
        {/* Logo */}
        <Link href="/" className="flex flex-col leading-none shrink-0 mr-2">
          <span
            className="text-2xl font-bold tracking-tight"
            style={{ color: '#2563EB', fontFamily: 'var(--font-manrope)' }}
          >
            NVC
          </span>
          <span
            className="text-[10px] font-medium tracking-wide"
            style={{ color: '#0B1F3A' }}
          >
            Electrical &amp; Lighting
          </span>
        </Link>

        {/* Search bar — hidden on mobile */}
        <div className="hidden md:flex flex-1">
          <SearchBar />
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3 ml-auto md:ml-0">
          {/* PIN Selector — hidden on mobile */}
          <button
            className="hidden lg:flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border border-gray-200 hover:border-blue-400 transition-colors"
            style={{ color: '#0B1F3A' }}
          >
            <MapPin size={14} className="text-blue-600" />
            <span>Select PIN</span>
          </button>

          {/* My Account dropdown — hidden on mobile */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setAccountOpen((v) => !v)}
              className="flex items-center gap-1 text-sm font-medium hover:text-blue-600 transition-colors"
              style={{ color: '#0B1F3A' }}
            >
              <User size={20} />
              <span className="hidden lg:inline">
                {customer ? (customer.full_name?.split(' ')[0] || customer.email?.split('@')[0] || 'Account') : 'Account'}
              </span>
              <ChevronDown size={14} />
            </button>
            {accountOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg shadow-lg bg-white border border-gray-100 py-1 z-50">
                {customer ? (
                  <>
                    <Link
                      href="/account"
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => setAccountOpen(false)}
                    >
                      <User size={15} /> My Profile
                    </Link>
                    <Link
                      href="/account/orders"
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Package size={15} /> My Orders
                    </Link>
                    <Link
                      href="/account/addresses"
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Settings size={15} /> Addresses
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={() => { logout(); setAccountOpen(false); }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      className="block px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => setAccountOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      href="/auth/register"
                      className="block px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => setAccountOpen(false)}
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Wishlist — hidden on mobile */}
          <Link
            href="/account/wishlist"
            className="relative hidden md:flex items-center hover:text-blue-600 transition-colors"
            style={{ color: '#0B1F3A' }}
            aria-label="Wishlist"
          >
            <Heart size={22} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center px-0.5">
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            className="relative flex items-center hover:text-blue-600 transition-colors"
            style={{ color: '#0B1F3A' }}
            aria-label="Cart"
          >
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center px-0.5">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Level 3 — Nav pills (hidden on mobile, hidden in compact mode) */}
      <nav
        className={cn(
          'hidden md:flex border-t border-gray-100 overflow-x-auto scrollbar-none transition-all duration-300',
          compact ? 'max-h-0 border-none' : 'max-h-12'
        )}
        style={{ backgroundColor: '#fff' }}
      >
        <div className="mx-auto max-w-screen-xl px-4 flex items-center gap-1 h-11">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-colors hover:bg-blue-50 hover:text-blue-600"
              style={{ color: '#0B1F3A' }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
    </>
  );
}
