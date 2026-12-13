'use client';

import Image from 'next/image';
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
  CheckCircle2,
  X,
} from 'lucide-react';
import AnnouncementBar from './AnnouncementBar';
import SearchBar from './SearchBar';
import { useCartStore } from '@/lib/store/cartStore';
import { useWishlistStore } from '@/lib/store/wishlistStore';
import { useAuthStore } from '@/lib/store/authStore';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import { LocateFixed } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'About Us', href: '/about' },
  { label: 'All Products', href: '/search' },
  { label: 'LED Lighting', href: '/c/led-lighting' },
  { label: 'Panel Lights', href: '/c/led-panel-lights' },
  { label: 'Battens & Tubes', href: '/c/led-battens' },
  { label: 'LED Bulbs', href: '/c/led-bulbs' },
  { label: 'Indoor', href: '/c/indoor-lighting' },
  { label: 'Outdoor', href: '/c/outdoor-lighting' },
  { label: 'Industrial', href: '/c/industrial-lighting' },
  { label: 'Decorative', href: '/c/decorative-lighting' },
  { label: 'Accessories', href: '/c/electrical-accessories' },
  { label: 'Offers', href: '/#offers' },
];

export default function Header() {
  const [compact, setCompact] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [savedPin, setSavedPin] = useState<{ pincode: string; city?: string; days?: number; serviceable?: boolean } | null>(null);
  const [pinChecking, setPinChecking] = useState(false);
  const [locatingPin, setLocatingPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { customer, logout } = useAuthStore();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('nvc-pincode');
      if (raw) {
        const parsed = JSON.parse(raw);
        setSavedPin(parsed);
        setPinInput(parsed.pincode || '');
      } else if (!sessionStorage.getItem('nvc-pin-prompted')) {
        sessionStorage.setItem('nvc-pin-prompted', '1');
        setPinOpen(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const verifyAndSavePin = async (cleaned: string) => {
    setPinError('');
    setPinChecking(true);
    try {
      const { data } = await api.get('/delivery/check', { params: { pincode: cleaned } });
      const res = data?.data;
      const pinInfo = res?.serviceable
        ? { pincode: cleaned, city: res.city, days: res.estimated_days, serviceable: true }
        : { pincode: cleaned, serviceable: false };
      setSavedPin(pinInfo);
      setPinInput(cleaned);
      localStorage.setItem('nvc-pincode', JSON.stringify(pinInfo));
    } catch {
      const pinInfo = { pincode: cleaned, serviceable: false };
      setSavedPin(pinInfo);
      setPinInput(cleaned);
      localStorage.setItem('nvc-pincode', JSON.stringify(pinInfo));
    } finally {
      setPinChecking(false);
    }
  };

  const handlePinCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPinError('Enter a valid 6-digit PIN code');
      return;
    }
    await verifyAndSavePin(cleaned);
  };

  const handleDetectExactPin = () => {
    if (!navigator.geolocation) {
      setPinError('Location access is not supported by your browser. Please enter PIN manually.');
      return;
    }
    setPinError('');
    setLocatingPin(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const geo = await res.json();
          const detected = String(geo?.address?.postcode || '').replace(/\D/g, '').slice(0, 6);
          if (/^\d{6}$/.test(detected)) {
            await verifyAndSavePin(detected);
          } else {
            setPinError('Could not detect a 6-digit PIN for your location. Enter PIN manually.');
          }
        } catch {
          setPinError('Unable to resolve location PIN. Please enter your 6-digit PIN manually.');
        } finally {
          setLocatingPin(false);
        }
      },
      () => {
        setPinError('Location permission denied. Please enter your desired 6-digit PIN below.');
        setLocatingPin(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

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
        {/* Level 2 — Logo / Search / Actions (fixed h-[72px] prevents scroll bounce & keeps bigger brand logo prominent) */}
        <div className="mx-auto max-w-screen-xl px-4 flex items-center gap-4 h-[72px]">
          {/* Logo + Transparent Wordmark */}
          <Link href="/" className="flex items-center gap-3 shrink-0 mr-2 group active:scale-95 transition-transform duration-150">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#D4AF37]/80 shadow-sm group-hover:scale-105 transition-transform duration-200 shrink-0">
              <Image
                src="/images/logo.jpg"
                alt="LUCASTA Emblem"
                fill
                className="object-cover"
                sizes="48px"
                priority
              />
            </div>
            <div className="relative h-10 w-40 sm:w-44 shrink-0">
              <Image
                src="/images/lucasta-wordmark.png"
                alt="LUCASTA LED LIGHTS"
                fill
                className="object-contain object-left"
                sizes="176px"
                priority
              />
            </div>
          </Link>

          {/* Search bar — hidden on mobile */}
          <div className="hidden md:flex flex-1">
            <SearchBar />
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3 ml-auto md:ml-0">
            {/* PIN Selector — interactive popover */}
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setPinOpen((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors"
                style={{ color: '#0B1F3A' }}
              >
                <MapPin size={14} className="text-blue-600 shrink-0" />
                <span>
                  {savedPin
                    ? `${savedPin.pincode}${savedPin.city ? ` (${savedPin.city})` : ''}`
                    : 'Select PIN'}
                </span>
              </button>

              {pinOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl shadow-xl bg-white border border-gray-100 p-4 z-50 animate-fade-in-up">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#0B1F3A]">
                      Check Delivery Availability
                    </span>
                    <button
                      type="button"
                      onClick={() => setPinOpen(false)}
                      className="text-gray-400 hover:text-gray-600"
                      aria-label="Close PIN selector"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <form onSubmit={handlePinCheck} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter desired 6-digit PIN"
                      className="flex-1 h-9 px-2.5 text-xs border rounded-md focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={pinChecking}
                      className="px-3 h-9 rounded-md bg-[#0B1F3A] text-white text-xs font-medium hover:bg-[#16335b] transition-colors"
                    >
                      {pinChecking ? '...' : 'Check'}
                    </button>
                  </form>
                  <button
                    type="button"
                    disabled={locatingPin}
                    onClick={handleDetectExactPin}
                    className="mt-2 w-full flex items-center justify-center gap-1.5 h-8 rounded-md border border-blue-200 bg-blue-50/70 text-blue-700 text-xs font-medium hover:bg-blue-100/70 transition-colors"
                  >
                    <LocateFixed size={13} />
                    {locatingPin ? 'Detecting location...' : 'Use My Exact Current PIN'}
                  </button>
                  {pinError && <p className="text-[11px] text-red-600 mt-1.5">{pinError}</p>}
                  {savedPin && !pinError && (
                    <div className="mt-2.5 text-xs flex items-start gap-1.5">
                      <CheckCircle2
                        size={14}
                        className={savedPin.serviceable ? 'text-green-600 mt-0.5 shrink-0' : 'text-red-500 mt-0.5 shrink-0'}
                      />
                      <span className={savedPin.serviceable ? 'text-gray-700' : 'text-red-600'}>
                        {savedPin.serviceable
                          ? `Delivery available to ${savedPin.pincode}${savedPin.city ? ` (${savedPin.city})` : ''}${savedPin.days ? ` in ${savedPin.days} days` : ''}.`
                          : `Delivery is currently not available for PIN ${savedPin.pincode}. Check Admin Delivery PINs or enter another PIN.`}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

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

        {/* Level 3 — Nav pills (fixed height, never collapses on scroll) */}
        <nav
          className="hidden md:flex border-t border-gray-100 overflow-x-auto scrollbar-none bg-white"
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
