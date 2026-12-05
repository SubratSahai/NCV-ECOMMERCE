import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

const categories = [
  { name: 'LED Panel Lights', image: '/images/products/panel-conceal-alu.jpg', href: '/c/led-panel-lights' },
  { name: 'LED Bulbs', image: '/images/products/bulb-a-type.jpg', href: '/c/led-bulbs' },
  { name: 'Battens & Tubes', image: '/images/products/batten-t5.jpg', href: '/c/led-battens' },
  { name: 'COB & Downlights', image: '/images/products/cob-mov-metal.jpg', href: '/c/indoor-lighting' },
  { name: 'LED Flood Lights', image: '/images/products/flood-back-chowk.jpg', href: '/c/led-flood-lights' },
  { name: 'LED Street Lights', image: '/images/products/street-light.jpg', href: '/c/led-street-lights' },
  { name: 'High Bay Lights', image: '/images/products/high-bay.jpg', href: '/c/led-high-bay' },
  { name: 'Decorative Lights', image: '/images/products/cob-delta-rose.jpg', href: '/c/decorative-lighting' },
  { name: 'Outdoor Lighting', image: '/images/products/bulk-head.jpg', href: '/c/outdoor-lighting' },
  { name: 'Industrial Lighting', image: '/images/products/flood-glass.jpg', href: '/c/industrial-lighting' },
  { name: 'All LED Lighting', image: '/images/products/panel-surface-alu.jpg', href: '/c/led-lighting' },
  { name: 'Accessories', image: '/images/products/street-bracket.jpg', href: '/c/electrical-accessories' },
];

export default function CategoryGrid() {
  return (
    <section className="py-14 px-4 bg-white" aria-labelledby="category-heading">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2
            id="category-heading"
            className="font-bold text-2xl md:text-3xl text-gray-900"
            style={{ fontFamily: 'var(--font-manrope)' }}
          >
            Shop by Category
          </h2>
          <Link
            href="/search"
            className="flex items-center gap-1 text-sm font-semibold hover:underline"
            style={{ color: '#2563EB', fontFamily: 'var(--font-inter)' }}
          >
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((cat, idx) => (
            <Link
              key={cat.href}
              href={cat.href}
              style={{ animationDelay: `${idx * 40}ms` }}
              className={cn(
                'group flex flex-col items-center justify-center gap-2.5 rounded-xl bg-white border border-gray-100 p-4 text-center animate-fade-in-up',
                'transition-all duration-300 hover:shadow-lg hover:border-blue-300 hover:-translate-y-1.5'
              )}
            >
              <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-nvc-grey/60 p-1 group-hover:scale-110 transition-transform duration-300">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  className="object-contain p-1"
                  sizes="64px"
                />
              </div>
              <span
                className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-blue-600 leading-tight transition-colors"
                style={{ fontFamily: 'var(--font-inter)' }}
              >
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
