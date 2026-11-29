import { Clock, ShieldCheck, Lock, Package, Headphones, Flag } from 'lucide-react';

const items = [
  {
    icon: Clock,
    title: 'Since 2013',
    subtitle: 'Over a decade of excellence',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Assured',
    subtitle: 'BIS & ISI certified products',
  },
  {
    icon: Lock,
    title: 'Secure Shopping',
    subtitle: '100% safe & encrypted checkout',
  },
  {
    icon: Package,
    title: 'Bulk Orders Welcome',
    subtitle: 'Special pricing for large volumes',
  },
  {
    icon: Headphones,
    title: 'Expert Support',
    subtitle: 'Dedicated customer helpdesk',
  },
  {
    icon: Flag,
    title: 'Indian Manufacturing',
    subtitle: 'Made in India',
  },
];

export default function TrustStrip() {
  return (
    <section
      className="w-full py-6 px-4"
      style={{ backgroundColor: '#F5F7FA' }}
      aria-label="Trust indicators"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-center md:justify-between gap-6">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 min-w-[140px]"
              >
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: '#EEF3FD' }}
                >
                  <Icon className="w-5 h-5" style={{ color: '#2563EB' }} />
                </div>
                <div>
                  <p
                    className="font-bold text-sm text-gray-800"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {item.title}
                  </p>
                  <p
                    className="text-xs text-gray-500"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
