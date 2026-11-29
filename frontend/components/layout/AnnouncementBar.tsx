'use client';

import Link from 'next/link';

const links = [
  { label: 'Track Order', href: '/support/track-order' },
  { label: 'Bulk Orders', href: '/business/bulk-order' },
  { label: 'Become a Dealer', href: '/business/become-a-dealer' },
  { label: 'Support', href: '/support' },
];

export default function AnnouncementBar() {
  return (
    <div
      className="w-full text-xs"
      style={{ backgroundColor: '#0B1F3A', color: '#D4AF37' }}
    >
      <div className="mx-auto max-w-screen-xl px-4 flex items-center justify-between h-9 gap-4">
        {/* Left text — hidden on very small screens */}
        <p className="hidden sm:block whitespace-nowrap font-medium shrink-0">
          Your Trusted Destination for Electrical &amp; Lighting Solutions.
        </p>

        {/* Right links — horizontally scrollable on mobile */}
        <nav
          className="flex items-center gap-4 overflow-x-auto scrollbar-none ml-auto"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap font-medium transition-opacity hover:opacity-80 focus:outline-none focus:underline"
              style={{ color: '#D4AF37' }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
