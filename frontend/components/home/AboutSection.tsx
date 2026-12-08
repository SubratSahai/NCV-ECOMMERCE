'use client';

import Link from 'next/link';
import { ArrowRight, Building2, Lightbulb, Gauge, MapPin } from 'lucide-react';
import { useSiteSettings } from '@/lib/queries/settings';

const milestones = [
  {
    year: '2013',
    title: 'Energy Metering',
    description: 'Established in Pune, specialising in reliable electrical metering solutions.',
    icon: Gauge,
  },
  {
    year: '2018',
    title: 'LUCASTA LED LIGHTS',
    description: 'Expanded into LED lighting manufacturing with our flagship lighting brand.',
    icon: Lightbulb,
  },
  {
    year: 'Today',
    title: 'Pan-India B2B & B2C',
    description: 'Serving homes, commercial spaces, industries, builders, and dealers.',
    icon: Building2,
  },
];

export default function AboutSection() {
  const { data } = useSiteSettings();
  const c = data.company_info;

  return (
    <section className="py-16 bg-gradient-to-b from-white to-[#F5F7FA] border-t border-gray-100">
      <div className="mx-auto max-w-screen-xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Company Overview */}
          <div className="lg:col-span-7 space-y-5 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1F3A]/5 text-[#0B1F3A] text-xs font-semibold tracking-wide uppercase">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
              Pune, Maharashtra · Established {c.established_year}
            </div>

            <h2 className="text-3xl md:text-4xl font-manrope font-bold text-[#0B1F3A] leading-tight">
              {c.about_title}
            </h2>
            <p className="text-base font-semibold text-[#2563EB]">
              {c.about_subtitle}
            </p>

            <p className="text-gray-600 leading-relaxed text-[15px] whitespace-pre-line">
              {c.about_story}
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1F3A] hover:bg-[#14335c] text-white font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
              >
                Discover Our Story
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#0B1F3A]/20 bg-white hover:border-[#2563EB] text-[#0B1F3A] font-semibold text-sm transition-all duration-200"
              >
                Contact Our Pune Office
              </Link>
            </div>
          </div>

          {/* Right: Milestone Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            {milestones.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.year}
                  className="group bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-[#2563EB]/30 transition-all duration-200 hover:-translate-y-0.5 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#0B1F3A] text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#2563EB] group-hover:text-white transition-colors duration-200">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#0B1F3A]">
                        {item.year}
                      </span>
                      <h3 className="font-manrope font-bold text-[#0B1F3A]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
