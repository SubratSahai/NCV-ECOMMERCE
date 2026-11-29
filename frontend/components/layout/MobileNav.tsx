'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Search, Heart, User, X } from 'lucide-react';
import { useWishlistStore } from '@/lib/store/wishlistStore';
import { cn } from '@/lib/utils';
import SearchBar from './SearchBar';

export default function MobileNav() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      {/* Mobile Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-white md:hidden flex flex-col">
          <div className="flex items-center gap-2 p-3 border-b border-gray-200">
            <SearchBar
              autoFocus
              className="flex-1"
              onNavigate={() => setSearchOpen(false)}
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-2 text-gray-600 hover:text-gray-900"
            >
              <X size={20} />
            </button>
          </div>
          <div className="p-4 text-xs text-gray-500">
            Type at least 2 characters to search NVC electrical &amp; lighting products.
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-5 h-16">
          <Link
            href="/"
            className={cn(
              'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
              isActive('/') ? 'text-[#2563EB]' : 'text-[#0B1F3A]/70 hover:text-[#2563EB]'
            )}
          >
            <Home size={20} />
            <span>Home</span>
          </Link>

          <Link
            href="/c/led-lighting"
            className={cn(
              'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
              isActive('/c') ? 'text-[#2563EB]' : 'text-[#0B1F3A]/70 hover:text-[#2563EB]'
            )}
          >
            <LayoutGrid size={20} />
            <span>Categories</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
              searchOpen ? 'text-[#2563EB]' : 'text-[#0B1F3A]/70 hover:text-[#2563EB]'
            )}
          >
            <Search size={20} />
            <span>Search</span>
          </button>

          <Link
            href="/account/wishlist"
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
              isActive('/account/wishlist')
                ? 'text-[#2563EB]'
                : 'text-[#0B1F3A]/70 hover:text-[#2563EB]'
            )}
          >
            <div className="relative">
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center px-1">
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              )}
            </div>
            <span>Wishlist</span>
          </Link>

          <Link
            href="/account"
            className={cn(
              'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
              pathname === '/account' ||
                (isActive('/account') && !isActive('/account/wishlist'))
                ? 'text-[#2563EB]'
                : 'text-[#0B1F3A]/70 hover:text-[#2563EB]'
            )}
          >
            <User size={20} />
            <span>Account</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
