'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Award, ExternalLink, Eye, FileText, X } from 'lucide-react'
import { CertificateItem, PolicySettings, useSiteSettings } from '@/lib/queries/settings'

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
  const certificates = data.certificates || []
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [previewCert, setPreviewCert] = useState<CertificateItem | null>(null)

  const categories = [
    'All',
    ...Array.from(new Set(certificates.map((cert) => cert.category).filter(Boolean) as string[])),
  ]

  const visibleCertificates =
    selectedCategory === 'All'
      ? certificates
      : certificates.filter((cert) => cert.category === selectedCategory)

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-5xl space-y-8">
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

        {/* Certifications & Government Approvals Section */}
        <section id="certifications" className="bg-white rounded-xl p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-nvc-gold mb-1">
                <Award className="w-4 h-4" />
                Verified Credentials
              </div>
              <h2 className="text-2xl md:text-3xl font-manrope font-bold text-nvc-navy">
                Certifications &amp; Government Approvals
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Official registrations, quality licences, and government project completion approvals held by {c.company_name}.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-nvc-navy/5 text-nvc-navy">
              {visibleCertificates.length} Documents
            </span>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-nvc-navy text-nvc-gold'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {visibleCertificates.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              No certificates are currently published in this category.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="group rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-white hover:border-nvc-blue/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden"
                >
                  {/* Visual Header */}
                  <div className="p-4 space-y-3">
                    {cert.file_type === 'image' ? (
                      <div className="relative h-36 w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cert.file_url}
                          alt={cert.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="h-28 rounded-lg bg-gradient-to-br from-[#0B1F3A] to-[#163663] text-white p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-nvc-gold/20 text-nvc-gold">
                            {cert.category || 'Official Document'}
                          </span>
                          <FileText className="w-5 h-5 text-nvc-gold shrink-0" />
                        </div>
                        <p className="text-[11px] font-mono text-white/80 truncate">
                          {cert.reference_no || 'Verified PDF Document'}
                        </p>
                      </div>
                    )}

                    <div className="space-y-1">
                      <h3 className="font-manrope font-bold text-sm text-nvc-navy leading-snug">
                        {cert.title}
                      </h3>
                      {cert.issuer && <p className="text-xs text-gray-600">{cert.issuer}</p>}
                      {cert.issue_date && (
                        <p className="text-[11px] text-gray-400">Issued: {cert.issue_date}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-4 py-3 bg-white border-t border-gray-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-nvc-navy hover:text-nvc-blue transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Certificate
                    </button>
                    <a
                      href={cert.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-nvc-blue hover:underline"
                    >
                      Open
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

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

      {/* Interactive Certificate Preview Modal */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4 bg-nvc-navy text-white">
              <div className="min-w-0">
                <h3 className="font-manrope font-bold text-base truncate">{previewCert.title}</h3>
                {previewCert.issuer && (
                  <p className="text-xs text-white/75 truncate">{previewCert.issuer}</p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={previewCert.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-nvc-gold text-nvc-navy text-xs font-bold hover:opacity-90"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open in New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white"
                  aria-label="Close certificate preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-gray-100 overflow-auto flex items-center justify-center p-2">
              {previewCert.file_type === 'image' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewCert.file_url}
                  alt={previewCert.title}
                  className="max-h-full max-w-full object-contain rounded"
                />
              ) : (
                <iframe
                  src={previewCert.file_url}
                  title={previewCert.title}
                  className="w-full h-full rounded border-0 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
