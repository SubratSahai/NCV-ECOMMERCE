import Link from 'next/link';
import { Award, PackageCheck, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const stats = [
  { icon: Award, value: 'Est. 2013', label: 'Trusted Electrical Heritage' },
  { icon: PackageCheck, value: '100+ Products', label: 'Comprehensive LED Portfolio' },
  { icon: Globe2, value: 'Pan-India', label: 'Nationwide Distribution Network' },
];

export default function BrandBanner() {
  return (
    <section
      className="w-full bg-nvc-navy text-white py-16 px-4 relative overflow-hidden"
      aria-labelledby="lucasta-brand-heading"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left column: Brand identity & stats */}
          <div className="space-y-6">
            <div>
              <span className="inline-block text-xs font-inter uppercase tracking-widest text-nvc-gold/80 mb-2">
                Our Flagship Brand
              </span>
              <h2
                id="lucasta-brand-heading"
                className="font-manrope font-extrabold text-5xl md:text-6xl tracking-tight text-nvc-gold"
              >
                LUCASTA
              </h2>
              <p className="font-manrope text-xl md:text-2xl text-white/90 mt-2">
                Light Beyond Expectations
              </p>
            </div>

            <p className="font-inter text-white/70 max-w-xl leading-relaxed">
              Engineered in India for residential, commercial, and heavy industrial environments.
              LUCASTA combines high-lumen efficiency with long-lasting durability.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.value}
                    className="rounded-xl bg-white/5 border border-white/10 p-4"
                  >
                    <Icon className="w-5 h-5 text-nvc-gold mb-2" />
                    <p className="font-manrope font-bold text-lg text-white">
                      {stat.value}
                    </p>
                    <p className="font-inter text-xs text-white/60 mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-4 lg:justify-end">
            <Button
              asChild
              size="lg"
              variant="gold"
              className="font-inter font-semibold px-8 h-12 text-base"
            >
              <Link href="/brand/lucasta">Shop LUCASTA</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="font-inter font-semibold px-8 h-12 text-base border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/business/become-a-dealer">Become a Dealer</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
