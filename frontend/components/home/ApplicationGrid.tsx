'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useSiteSettings } from '@/lib/queries/settings';

export default function ApplicationGrid() {
  const { data } = useSiteSettings();
  const applications = data.applications;

  return (
    <section className="py-14 px-4 bg-white" aria-labelledby="application-heading">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2
              id="application-heading"
              className="font-manrope font-bold text-2xl md:text-3xl text-nvc-navy"
            >
              Shop by Application
            </h2>
            <p className="font-inter text-sm text-gray-600 mt-1">
              Tailored lighting and electrical systems for every environment.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {applications.map((app) => (
            <Link
              key={app.slug}
              href={`/solutions/${app.slug}`}
              className="group relative overflow-hidden rounded-xl aspect-[3/4] flex items-end p-4 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              {/* Fallback gradient background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${app.gradient} transition-transform duration-500 group-hover:scale-105`}
              />
              {/* Admin-configured application photo */}
              {app.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={app.image_url}
                  alt={app.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              )}
              {/* Bottom dark gradient overlay for legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

              <div className="relative z-10 flex items-center justify-between w-full gap-2">
                <span className="font-manrope font-bold text-white text-sm md:text-base leading-snug">
                  {app.name}
                </span>
                <ArrowUpRight className="w-4 h-4 text-nvc-gold flex-shrink-0 opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
