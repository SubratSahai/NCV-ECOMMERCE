'use client';

import { useState } from 'react';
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

const FOOTER_COLUMNS = [
  {
    id: 'quick-links',
    title: 'Quick Links',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
      { label: 'Sitemap', href: '/sitemap' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    id: 'shop',
    title: 'Shop',
    links: [
      { label: 'LED Lighting', href: '/c/led-lighting' },
      { label: 'Energy Meters', href: '/c/energy-meters' },
      { label: 'Industrial', href: '/c/industrial' },
      { label: 'Outdoor', href: '/c/outdoor' },
      { label: 'Decorative', href: '/c/decorative' },
      { label: 'Accessories', href: '/c/accessories' },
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
            <Link href="/" className="inline-flex flex-col leading-none">
              <span
                className="text-2xl font-bold tracking-tight text-[#2563EB]"
                style={{ fontFamily: 'var(--font-manrope)' }}
              >
                NVC
              </span>
              <span className="text-[11px] font-medium tracking-wide text-gray-300 mt-0.5">
                Electrical &amp; Lighting
              </span>
            </Link>
            <p className="text-sm text-gray-300 leading-relaxed">
              Powering Progress. Illuminating Possibilities.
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
          &copy; 2026 New Venture Corporation. All Rights Reserved. | Made in India 🇮🇳 | Powered by LUCASTA Technology
        </div>
      </div>
    </footer>
  );
}
