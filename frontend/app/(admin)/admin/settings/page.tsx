'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Building2, FileText, ImagePlus, Layers, Plus, Save, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { uploadAdminImageFile } from '@/lib/upload'
import {
  ApplicationItem,
  CompanyInfoSettings,
  FALLBACK_SITE_SETTINGS,
  PolicySettings,
  useSiteSettings,
} from '@/lib/queries/settings'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const GRADIENT_PRESETS = [
  { label: 'Warm Amber', value: 'from-amber-700 via-orange-800 to-nvc-navy' },
  { label: 'Sky Blue', value: 'from-sky-700 via-blue-800 to-nvc-navy' },
  { label: 'Purple Indigo', value: 'from-purple-700 via-indigo-800 to-nvc-navy' },
  { label: 'Slate Industrial', value: 'from-slate-600 via-slate-800 to-nvc-navy' },
  { label: 'Zinc Warehouse', value: 'from-zinc-600 via-stone-800 to-nvc-navy' },
  { label: 'Teal Workshop', value: 'from-cyan-700 via-teal-800 to-nvc-navy' },
  { label: 'Deep Ocean', value: 'from-blue-700 via-slate-800 to-nvc-navy' },
  { label: 'Rose Hospitality', value: 'from-rose-700 via-amber-900 to-nvc-navy' },
  { label: 'Emerald Garden', value: 'from-emerald-700 via-green-900 to-nvc-navy' },
]

const SAMPLE_PHOTOS = [
  { label: 'COB Spot (Home)', url: '/images/products/cob-delta-rose.jpg' },
  { label: 'LED Panel (Office)', url: '/images/products/panel-conceal-alu.jpg' },
  { label: 'Movable COB (Retail)', url: '/images/products/cob-mov-metal.jpg' },
  { label: 'High Bay (Factory)', url: '/images/products/high-bay.jpg' },
  { label: 'Flood Light (Warehouse)', url: '/images/products/flood-back-chowk.jpg' },
  { label: 'T5 Batten (Workshop)', url: '/images/products/batten-t5.jpg' },
  { label: 'Street Light (Highways)', url: '/images/products/street-light.jpg' },
  { label: 'Foot Lamp (Hospitality)', url: '/images/products/foot-lamp.jpg' },
  { label: 'Surface Panel (Real Estate)', url: '/images/products/panel-surface-alu.jpg' },
  { label: 'RGB Flood (Outdoor)', url: '/images/products/flood-rgb.jpg' },
]

export default function AdminSiteSettingsPage() {
  const qc = useQueryClient()
  const { data: settings, isPlaceholderData } = useSiteSettings()
  const initializedRef = useRef(false)
  const [activeTab, setActiveTab] = useState<'company' | 'policies' | 'applications'>('company')

  const [companyInfo, setCompanyInfo] = useState<CompanyInfoSettings>(
    FALLBACK_SITE_SETTINGS.company_info
  )
  const [policies, setPolicies] = useState<PolicySettings>(FALLBACK_SITE_SETTINGS.policies)
  const [applications, setApplications] = useState<ApplicationItem[]>(
    FALLBACK_SITE_SETTINGS.applications
  )
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null)

  useEffect(() => {
    if (settings && !isPlaceholderData && !initializedRef.current) {
      initializedRef.current = true
      setCompanyInfo(settings.company_info)
      setPolicies(settings.policies)
      setApplications(settings.applications)
    }
  }, [settings, isPlaceholderData])

  const saveMutation = useMutation({
    mutationFn: async () => {
      await api.put('/admin/settings', {
        company_info: companyInfo,
        policies,
        applications: applications.filter((a) => a.name.trim() && a.slug.trim()),
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-settings'] })
      toast.success('Site content & settings saved! Customer pages updated.')
    },
    onError: () => toast.error('Failed to save site settings'),
  })

  const handleAddApplication = () => {
    setApplications((prev) => [
      ...prev,
      {
        name: 'New Application',
        slug: `new-application-${prev.length + 1}`,
        gradient: GRADIENT_PRESETS[prev.length % GRADIENT_PRESETS.length].value,
        image_url: '/images/products/panel-conceal-alu.jpg',
      },
    ])
  }

  const handlePhotoUpload = async (index: number, file?: File) => {
    if (!file) return
    setUploadingIndex(index)
    try {
      const uploadedUrl = await uploadAdminImageFile(file)
      const nextApps = applications.map((item, idx) =>
        idx === index ? { ...item, image_url: uploadedUrl } : item
      )
      setApplications(nextApps)
      await api.put('/admin/settings', {
        applications: nextApps.filter((a) => a.name.trim() && a.slug.trim()),
      })
      qc.invalidateQueries({ queryKey: ['site-settings'] })
      toast.success('Photo uploaded and published to storefront!')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error)?.message ||
        'Image upload failed (PNG, JPG, WEBP, GIF under 5 MB supported).'
      toast.error(msg)
    } finally {
      setUploadingIndex(null)
    }
  }

  const updateAppField = (index: number, field: keyof ApplicationItem, value: string) => {
    setApplications((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item
        if (field === 'name') {
          const autoSlug = value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
          return { ...item, name: value, slug: autoSlug || item.slug }
        }
        return { ...item, [field]: value }
      })
    )
  }

  const removeApp = (index: number) => {
    setApplications((prev) => prev.filter((_, idx) => idx !== index))
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
            Site Content, Policies &amp; Applications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Edit company info, contact details, legal policies, and Shop by Application options shown across the customer site.
          </p>
        </div>
        <Button
          variant="gold"
          disabled={saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          <Save className="w-4 h-4 mr-2" />
          {saveMutation.isPending ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        {[
          { key: 'company', label: 'Company & Contact Info', icon: Building2 },
          { key: 'policies', label: 'Terms, Privacy & Policies', icon: FileText },
          { key: 'applications', label: 'Shop by Application', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'bg-nvc-navy text-nvc-gold'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'company' && (
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-5 border border-gray-100">
          <h2 className="text-lg font-manrope font-bold text-nvc-navy">
            Company Profile &amp; Contact Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700">Company Name</label>
              <Input
                value={companyInfo.company_name}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Brand Name</label>
              <Input
                value={companyInfo.brand_name}
                onChange={(e) => setCompanyInfo({ ...companyInfo, brand_name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Tagline</label>
              <Input
                value={companyInfo.tagline}
                onChange={(e) => setCompanyInfo({ ...companyInfo, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Established Year</label>
              <Input
                value={companyInfo.established_year}
                onChange={(e) =>
                  setCompanyInfo({ ...companyInfo, established_year: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Primary Phone</label>
              <Input
                value={companyInfo.phone}
                onChange={(e) => setCompanyInfo({ ...companyInfo, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Secondary Phone</label>
              <Input
                value={companyInfo.secondary_phone}
                onChange={(e) =>
                  setCompanyInfo({ ...companyInfo, secondary_phone: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">WhatsApp Number</label>
              <Input
                value={companyInfo.whatsapp}
                onChange={(e) => setCompanyInfo({ ...companyInfo, whatsapp: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Official Email</label>
              <Input
                value={companyInfo.email}
                onChange={(e) => setCompanyInfo({ ...companyInfo, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Working Hours</label>
              <Input
                value={companyInfo.working_hours}
                onChange={(e) => setCompanyInfo({ ...companyInfo, working_hours: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">GSTIN</label>
              <Input
                value={companyInfo.gstin}
                onChange={(e) => setCompanyInfo({ ...companyInfo, gstin: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700">Factory / Office Address</label>
            <Input
              value={companyInfo.address}
              onChange={(e) => setCompanyInfo({ ...companyInfo, address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700">About Section Title</label>
              <Input
                value={companyInfo.about_title}
                onChange={(e) => setCompanyInfo({ ...companyInfo, about_title: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">About Section Subtitle</label>
              <Input
                value={companyInfo.about_subtitle}
                onChange={(e) =>
                  setCompanyInfo({ ...companyInfo, about_subtitle: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700">Company Story (About Us &amp; Homepage)</label>
            <textarea
              rows={5}
              value={companyInfo.about_story}
              onChange={(e) => setCompanyInfo({ ...companyInfo, about_story: e.target.value })}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nvc-blue"
            />
          </div>
        </div>
      )}

      {activeTab === 'policies' && (
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-5 border border-gray-100">
          <h2 className="text-lg font-manrope font-bold text-nvc-navy">
            Terms, Privacy, Shipping, Returns &amp; Warranty Policy
          </h2>
          {(
            [
              { key: 'terms_content', label: 'Terms & Conditions (/terms)' },
              { key: 'privacy_content', label: 'Privacy Policy (/privacy-policy)' },
              { key: 'shipping_content', label: 'Shipping Policy (/shipping-policy)' },
              { key: 'refund_content', label: 'Return & Refund Policy (/refund-policy)' },
              { key: 'warranty_terms', label: 'Warranty Policy (Product & Price List Terms)' },
            ] as const
          ).map((field) => (
            <div key={field.key}>
              <label className="text-xs font-semibold text-gray-700">{field.label}</label>
              <textarea
                rows={4}
                value={policies[field.key]}
                onChange={(e) => setPolicies({ ...policies, [field.key]: e.target.value })}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nvc-blue"
              />
            </div>
          ))}
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-4 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-manrope font-bold text-nvc-navy">
                Shop by Application Options ({applications.length})
              </h2>
              <p className="text-xs text-gray-500">
                Customize cards shown in the &ldquo;Shop by Application&rdquo; carousel/grid on the customer homepage.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleAddApplication}>
              <Plus className="w-4 h-4 mr-1" /> Add Application
            </Button>
          </div>

          <div className="space-y-4">
            {applications.map((app, index) => (
              <div
                key={`${app.slug}-${index}`}
                className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3"
              >
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  {/* Live Card Preview */}
                  <div className="relative w-24 h-32 rounded-lg overflow-hidden shrink-0 border border-gray-200 shadow-sm bg-gray-100">
                    <div className={`absolute inset-0 bg-gradient-to-br ${app.gradient}`} />
                    {app.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={app.image_url}
                        alt={app.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="relative z-10 h-full flex items-center justify-center text-white/70">
                        <ImagePlus className="w-6 h-6" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="relative z-10 block px-2 pb-1.5 pt-20 text-[10px] font-bold text-white leading-tight truncate">
                      {app.name || 'Preview'}
                    </span>
                  </div>

                  {/* Fields */}
                  <div className="flex-1 w-full space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                      <div className="md:col-span-4">
                        <label className="text-[11px] font-semibold text-gray-500">
                          Display Name
                        </label>
                        <Input
                          value={app.name}
                          onChange={(e) => updateAppField(index, 'name', e.target.value)}
                          placeholder="e.g. Home, Warehouses"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="text-[11px] font-semibold text-gray-500">
                          URL Slug (/solutions/...)
                        </label>
                        <Input
                          value={app.slug}
                          onChange={(e) => updateAppField(index, 'slug', e.target.value)}
                          placeholder="e.g. home"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-[11px] font-semibold text-gray-500">
                          Fallback Theme
                        </label>
                        <select
                          value={app.gradient}
                          onChange={(e) => updateAppField(index, 'gradient', e.target.value)}
                          className="w-full h-10 rounded-md border border-gray-300 bg-white px-2 text-xs"
                        >
                          {GRADIENT_PRESETS.map((preset) => (
                            <option key={preset.value} value={preset.value}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-1 flex justify-end pt-4">
                        <button
                          type="button"
                          onClick={() => removeApp(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                          aria-label="Remove application"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Photo Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                      <div className="md:col-span-6">
                        <label className="text-[11px] font-semibold text-gray-500">
                          Photo URL (uploaded path or https://...)
                        </label>
                        <Input
                          value={app.image_url || ''}
                          onChange={(e) => updateAppField(index, 'image_url', e.target.value)}
                          placeholder="/images/products/cob-delta-rose.jpg"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-[11px] font-semibold text-gray-500">
                          Quick Built-in Photo
                        </label>
                        <select
                          value={
                            SAMPLE_PHOTOS.some((p) => p.url === app.image_url)
                              ? app.image_url
                              : ''
                          }
                          onChange={(e) => {
                            if (e.target.value) updateAppField(index, 'image_url', e.target.value)
                          }}
                          className="w-full h-10 rounded-md border border-gray-300 bg-white px-2 text-xs"
                        >
                          <option value="">Select preset photo...</option>
                          {SAMPLE_PHOTOS.map((photo) => (
                            <option key={photo.url} value={photo.url}>
                              {photo.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-3 flex gap-2">
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-md bg-nvc-navy text-white text-xs font-semibold cursor-pointer hover:bg-[#16335b] transition-colors">
                          <Upload className="w-3.5 h-3.5 text-nvc-gold" />
                          <span>
                            {uploadingIndex === index ? 'Uploading...' : 'Upload Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            disabled={uploadingIndex === index}
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              void handlePhotoUpload(index, file)
                              e.target.value = ''
                            }}
                            className="hidden"
                          />
                        </label>
                        {app.image_url && (
                          <button
                            type="button"
                            onClick={() => updateAppField(index, 'image_url', '')}
                            className="h-10 px-2.5 rounded-md border border-gray-300 bg-white text-xs text-gray-600 hover:bg-gray-100"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
