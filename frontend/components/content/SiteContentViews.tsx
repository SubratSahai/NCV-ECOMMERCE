'use client'

import Link from 'next/link'
import { PolicySettings, useSiteSettings } from '@/lib/queries/settings'

interface PolicyContentViewProps {
  title: string
  policyKey: keyof PolicySettings
  extraHeading?: string
}

export function PolicyContentView({ title, policyKey, extraHeading }: PolicyContentViewProps) {
  const { data } = useSiteSettings()
  const content = data.policies[policyKey]
  const company = data.company_info

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-xl p-8 shadow-sm space-y-5">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">{title}</h1>
        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          {content}
        </div>
        {extraHeading && (
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <h2 className="text-lg font-manrope font-bold text-nvc-navy">{extraHeading}</h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {data.policies.warranty_terms}
            </p>
          </div>
        )}
        <div className="pt-4 border-t border-gray-100 text-xs text-gray-500">
          Published by {company.company_name} ({company.brand_name}) &middot;{' '}
          <a href={`mailto:${company.email}`} className="text-nvc-blue hover:underline">
            {company.email}
          </a>{' '}
          &middot; {company.phone}
        </div>
      </div>
    </div>
  )
}

export function AboutContentView() {
  const { data } = useSiteSettings()
  const c = data.company_info

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl space-y-8">
        <div className="bg-white rounded-xl p-8 shadow-sm space-y-4">
          <p className="text-nvc-gold font-semibold text-sm uppercase tracking-wider">
            Since {c.established_year} &middot; {c.tagline}
          </p>
          <h1 className="text-4xl font-manrope font-bold text-nvc-navy">{c.about_title}</h1>
          <p className="text-base font-semibold text-nvc-blue">{c.about_subtitle}</p>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">{c.about_story}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
            <div>
              <p className="text-2xl font-bold text-nvc-navy">{c.established_year}</p>
              <p className="text-xs text-gray-500">Established</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-nvc-navy">100+</p>
              <p className="text-xs text-gray-500">SKU Catalogue</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-nvc-navy">Pan-India</p>
              <p className="text-xs text-gray-500">Distribution</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-nvc-navy">B2B &amp; B2C</p>
              <p className="text-xs text-gray-500">Fulfillment</p>
            </div>
          </div>

          <div className="pt-4 border-t text-xs text-gray-500 space-y-1">
            <p>
              <strong className="text-nvc-navy">Headquarters:</strong> {c.address}
            </p>
            <p>
              <strong className="text-nvc-navy">Contact:</strong> {c.phone} / {c.secondary_phone} &middot;{' '}
              {c.email}
            </p>
          </div>
        </div>

        <div className="bg-nvc-navy text-white rounded-xl p-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-manrope font-bold">Join NVC Family</h2>
            <p className="text-white/80 text-sm">
              Looking for bulk pricing or dealership opportunities?
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/business/request-a-quote"
              className="px-4 py-2 bg-nvc-blue rounded-lg text-sm font-medium"
            >
              Request a Quote
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2 border border-white/30 rounded-lg text-sm font-medium"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
