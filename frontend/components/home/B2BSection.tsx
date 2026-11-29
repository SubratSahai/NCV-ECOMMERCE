import Link from 'next/link';
import {
  CheckCircle2,
  FileText,
  Boxes,
  Briefcase,
  Building2,
  ArrowRight,
} from 'lucide-react';

const features = [
  'Bulk Pricing',
  'Custom OEM',
  'Dedicated Account Manager',
  'Quick Turnaround',
];

const serviceCards = [
  {
    title: 'Request a Quote',
    description: 'Get customized pricing for your electrical & lighting requirements.',
    icon: FileText,
    href: '/business/request-a-quote',
  },
  {
    title: 'Bulk Order',
    description: 'Volume discounts and priority dispatch for large commercial orders.',
    icon: Boxes,
    href: '/business/bulk-order',
  },
  {
    title: 'Become a Dealer',
    description: 'Partner with NVC & LUCASTA to grow your regional distribution.',
    icon: Briefcase,
    href: '/business/become-a-dealer',
  },
  {
    title: 'Project Enquiry',
    description: 'End-to-end lighting design and supply for infrastructure projects.',
    icon: Building2,
    href: '/enquiry/project',
  },
];

export default function B2BSection() {
  return (
    <section className="py-16 px-4 bg-nvc-grey" aria-labelledby="b2b-heading">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Left: nvc-navy card */}
          <div className="rounded-2xl bg-nvc-navy text-white p-8 md:p-12 flex flex-col justify-between">
            <div>
              <span className="inline-block text-xs font-inter uppercase tracking-widest text-nvc-gold mb-3">
                B2B &amp; Enterprise Solutions
              </span>
              <h2
                id="b2b-heading"
                className="font-manrope font-bold text-3xl md:text-4xl text-white leading-tight mb-4"
              >
                Your Business. Our Expertise.
              </h2>
              <p className="font-inter text-white/75 text-base leading-relaxed mb-8">
                Whether you are an electrical contractor, industrial buyer, or retail distributor,
                NVC delivers reliable supply chains and tailored technical support across India.
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 font-inter text-sm text-white/90">
                    <CheckCircle2 className="w-5 h-5 text-nvc-gold flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10">
              <Link
                href="/business/request-a-quote"
                className="inline-flex items-center gap-2 font-inter font-semibold text-nvc-gold hover:underline"
              >
                Connect with our B2B desk <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right: 4 service cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {serviceCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group rounded-2xl bg-white border border-gray-100 p-6 flex flex-col justify-between hover:border-nvc-blue hover:shadow-lg transition-all duration-200"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-nvc-blue/10 flex items-center justify-center mb-4 group-hover:bg-nvc-blue transition-colors">
                      <Icon className="w-6 h-6 text-nvc-blue group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="font-manrope font-bold text-lg text-nvc-navy mb-2">
                      {card.title}
                    </h3>
                    <p className="font-inter text-sm text-gray-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-nvc-blue">
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
