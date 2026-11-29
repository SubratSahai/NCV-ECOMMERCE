import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const applications = [
  {
    name: 'Home',
    slug: 'home',
    gradient: 'from-amber-700 via-orange-800 to-nvc-navy',
  },
  {
    name: 'Offices',
    slug: 'offices',
    gradient: 'from-sky-700 via-blue-800 to-nvc-navy',
  },
  {
    name: 'Retail Stores',
    slug: 'retail-stores',
    gradient: 'from-purple-700 via-indigo-800 to-nvc-navy',
  },
  {
    name: 'Factories',
    slug: 'factories',
    gradient: 'from-slate-600 via-slate-800 to-nvc-navy',
  },
  {
    name: 'Warehouses',
    slug: 'warehouses',
    gradient: 'from-zinc-600 via-stone-800 to-nvc-navy',
  },
  {
    name: 'Workshops',
    slug: 'workshops',
    gradient: 'from-cyan-700 via-teal-800 to-nvc-navy',
  },
  {
    name: 'Roads & Highways',
    slug: 'roads-and-highways',
    gradient: 'from-blue-700 via-slate-800 to-nvc-navy',
  },
  {
    name: 'Hotels & Hospitality',
    slug: 'hotels-and-hospitality',
    gradient: 'from-rose-700 via-amber-900 to-nvc-navy',
  },
  {
    name: 'Real Estate',
    slug: 'real-estate',
    gradient: 'from-indigo-700 via-blue-900 to-nvc-navy',
  },
  {
    name: 'Outdoor & Garden',
    slug: 'outdoor-and-garden',
    gradient: 'from-emerald-700 via-green-900 to-nvc-navy',
  },
];

export default function ApplicationGrid() {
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
              {/* Lifestyle image placeholder gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${app.gradient} transition-transform duration-500 group-hover:scale-105`}
              />
              {/* Bottom dark gradient overlay for legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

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
