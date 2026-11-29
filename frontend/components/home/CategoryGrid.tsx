import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

const categories = [
  { name: 'LED Lighting', emoji: '💡', href: '/c/led-lighting' },
  { name: 'Energy Meters', emoji: '⚡', href: '/c/energy-meters' },
  { name: 'Indoor Lighting', emoji: '🏠', href: '/c/indoor' },
  { name: 'Outdoor Lighting', emoji: '🌳', href: '/c/outdoor' },
  { name: 'Industrial Lighting', emoji: '🏭', href: '/c/industrial' },
  { name: 'Decorative Lighting', emoji: '✨', href: '/c/decorative' },
  { name: 'Street Lighting', emoji: '🛣️', href: '/c/street-lighting' },
  { name: 'Flood Lights', emoji: '🔦', href: '/c/flood-lights' },
  { name: 'High Bay', emoji: '🏗️', href: '/c/high-bay' },
  { name: 'Battens & Tubes', emoji: '📺', href: '/c/battens' },
  { name: 'Panel Lights', emoji: '⬜', href: '/c/panel-lights' },
  { name: 'Accessories', emoji: '🔧', href: '/c/accessories' },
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
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className={cn(
                'group flex flex-col items-center justify-center gap-2 rounded-xl bg-white border border-gray-100 p-4 text-center',
                'transition-all duration-200 hover:shadow-lg hover:-translate-y-1'
              )}
              style={
                {
                  '--hover-border': '#2563EB',
                } as React.CSSProperties
              }
            >
              <span className="text-3xl" role="img" aria-label={cat.name}>
                {cat.emoji}
              </span>
              <span
                className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-blue-600 leading-tight"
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
