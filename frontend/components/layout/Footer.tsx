'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronDown,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSiteSettings } from '@/lib/queries/settings';

const FOOTER_COLUMNS = [
  {
    id: 'quick-links',
    title: 'Quick Links',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    id: 'shop',
    title: 'Shop',
    links: [
      { label: 'LED Lighting', href: '/c/led-lighting' },
      { label: 'Panel Lights', href: '/c/led-panel-lights' },
      { label: 'Industrial', href: '/c/industrial-lighting' },
      { label: 'Outdoor', href: '/c/outdoor-lighting' },
      { label: 'Decorative', href: '/c/decorative-lighting' },
      { label: 'Accessories', href: '/c/electrical-accessories' },
    ],
  },
  {
    id: 'business',
    title: 'Business',
    links: [
      { label: 'Request a Quote', href: '/business/request-quote' },
      { label: 'Bulk Orders', href: '/business/bulk-order' },
      { label: 'Become a Dealer', href: '/business/become-a-dealer' },
      { label: 'Project Enquiry', href: '/business/project-enquiry' },
      { label: 'OEM Solutions', href: '/business/oem-solutions' },
    ],
  },
  {
    id: 'support',
    title: 'Support',
    links: [
      { label: 'Track Order', href: '/support/track-order' },
      { label: 'FAQ', href: '/support/faq' },
      { label: 'Returns', href: '/support/returns' },
      { label: 'Shipping Policy', href: '/support/shipping-policy' },
      { label: 'Privacy Policy', href: '/support/privacy-policy' },
      { label: 'Terms', href: '/support/terms' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://facebook.com', icon: Facebook },
  { label: 'Twitter', href: 'https://twitter.com', icon: Twitter },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
  { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
];

export default function Footer() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const { data } = useSiteSettings();
  const c = data.company_info;

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <footer
      className="text-white pb-16 md:pb-0"
      style={{ backgroundColor: '#0B1F3A' }}
    >
      <div className="mx-auto max-w-screen-xl px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Col 1: Brand & Social */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 leading-none group active:scale-95 transition-transform">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#D4AF37]/70 shrink-0">
                <Image
                  src="/images/logo.jpg"
                  alt="LUCASTA LED LIGHTS"
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
              <div className="relative h-9 w-32 bg-white rounded-md px-2 py-1">
                <Image
                  src="/images/lucasta-wordmark.jpg"
                  alt="LUCASTA LED LIGHTS"
                  fill
                  className="object-contain p-0.5"
                  sizes="128px"
                />
              </div>
            </Link>
            <p className="text-sm text-gray-300 leading-relaxed">
              {c.tagline}
            </p>
            <p className="text-xs text-gray-400">
              {c.phone} &middot; {c.email}
            </p>
            <div className="flex items-center gap-3 pt-1">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2 rounded-full bg-white/10 text-white hover:text-[#D4AF37] hover:bg-white/15 transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Cols 2–5: Accordion on mobile, open columns on desktop */}
          {FOOTER_COLUMNS.map((col) => {
            const isOpen = !!openSections[col.id];
            return (
              <div
                key={col.id}
                className="border-b border-white/10 md:border-none pb-3 md:pb-0"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(col.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between md:pointer-events-none text-left"
                >
                  <h3
                    className="text-sm font-semibold uppercase tracking-wider text-white"
                    style={{ fontFamily: 'var(--font-manrope)' }}
                  >
                    {col.title}
                  </h3>
                  <ChevronDown
                    size={16}
                    className={cn(
                      'md:hidden text-gray-400 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>

                <ul
                  className={cn(
                    'mt-3 space-y-2 text-sm text-gray-300',
                    isOpen ? 'block' : 'hidden md:block'
                  )}
                >
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-[#D4AF37]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-screen-xl px-4 py-4 text-center text-xs text-gray-400">
          &copy; 2026 {c.company_name}. All Rights Reserved. | Made in India 🇮🇳 | Powered by {c.brand_name}
        </div>
      </div>
    </footer>
  );
}
