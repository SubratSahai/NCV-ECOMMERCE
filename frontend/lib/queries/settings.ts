'use client'

import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'

export interface CompanyInfoSettings {
  company_name: string
  brand_name: string
  tagline: string
  established_year: string
  about_title: string
  about_subtitle: string
  about_story: string
  phone: string
  secondary_phone: string
  whatsapp: string
  email: string
  address: string
  working_hours: string
  gstin: string
}

export interface PolicySettings {
  terms_content: string
  privacy_content: string
  shipping_content: string
  refund_content: string
  warranty_terms: string
}

export interface ApplicationItem {
  name: string
  slug: string
  gradient: string
}

export interface SiteSettingsData {
  company_info: CompanyInfoSettings
  policies: PolicySettings
  applications: ApplicationItem[]
}

export const FALLBACK_SITE_SETTINGS: SiteSettingsData = {
  company_info: {
    company_name: 'New Venture Corporation',
    brand_name: 'LUCASTA LED LIGHTS',
    tagline: 'Powering Progress. Illuminating Possibilities.',
    established_year: '2013',
    about_title: 'About New Venture Corporation',
    about_subtitle: 'Building Trust. Delivering Innovation.',
    about_story:
      'Established in 2013, New Venture Corporation is a Pune-based enterprise specialising in electrical metering solutions and LED lighting manufacturing. Beginning its journey in the energy metering sector, NVC expanded into LED lighting manufacturing in 2018 through its flagship brand, LUCASTA LED LIGHTS. Today, New Venture Corporation brings together a diverse range of electrical and lighting solutions for residential, commercial, industrial and infrastructure applications.',
    phone: '+91 98819 88100',
    secondary_phone: '+91 77220 09970',
    whatsapp: '+91 98819 88100',
    email: 'lighting.lucasta@gmail.com',
    address:
      'S.No. 261/3/1a, Marunji Road, Mulshi, At Post Hinjawadi, Pune 411057, Maharashtra, India',
    working_hours: 'Mon – Sat, 9:30 AM – 6:30 PM IST',
    gstin: 'Pending Verification (Update in Admin)',
  },
  policies: {
    terms_content:
      'Welcome to New Venture Corporation (NVC). All Dealer List Prices (DLP) are inclusive of GST. Payment terms are immediate unless agreed otherwise in writing for approved B2B accounts. Orders placed on the portal are subject to stock availability and dispatch confirmation.',
    privacy_content:
      'New Venture Corporation respects your privacy. We collect your contact, delivery address, and optional GSTIN details solely to process orders, provide quotes, generate tax invoices, and improve service delivery. We never sell customer data to third parties.',
    shipping_content:
      'Orders above ₹50,000 qualify for free delivery across serviceable locations. Standard orders are dispatched from our Pune warehouse within 24–48 business hours. Serviceability and estimated delivery timelines can be checked using your 6-digit PIN code.',
    refund_content:
      'We offer piece-to-piece replacement on defective products up to 100W within the warranty period. Products above 100W are repaired and returned within the warranty period. Returns or replacements must be requested from your My Account dashboard within the eligible window.',
    warranty_terms:
      '1 Year Warranty on LED Battens & LED Bulbs. 2 Years Warranty on rest of the LUCASTA LED Lighting range (piece-to-piece replacement up to 100W; above 100W repaired & returned within warranty period).',
  },
  applications: [
    { name: 'Home', slug: 'home', gradient: 'from-amber-700 via-orange-800 to-nvc-navy' },
    { name: 'Offices', slug: 'offices', gradient: 'from-sky-700 via-blue-800 to-nvc-navy' },
    { name: 'Retail Stores', slug: 'retail-stores', gradient: 'from-purple-700 via-indigo-800 to-nvc-navy' },
    { name: 'Factories', slug: 'factories', gradient: 'from-slate-600 via-slate-800 to-nvc-navy' },
    { name: 'Warehouses', slug: 'warehouses', gradient: 'from-zinc-600 via-stone-800 to-nvc-navy' },
    { name: 'Workshops', slug: 'workshops', gradient: 'from-cyan-700 via-teal-800 to-nvc-navy' },
    { name: 'Roads & Highways', slug: 'roads-and-highways', gradient: 'from-blue-700 via-slate-800 to-nvc-navy' },
    { name: 'Hotels & Hospitality', slug: 'hotels-and-hospitality', gradient: 'from-rose-700 via-amber-900 to-nvc-navy' },
    { name: 'Real Estate', slug: 'real-estate', gradient: 'from-indigo-700 via-blue-900 to-nvc-navy' },
    { name: 'Outdoor & Garden', slug: 'outdoor-and-garden', gradient: 'from-emerald-700 via-green-900 to-nvc-navy' },
  ],
}

export function useSiteSettings() {
  return useQuery<SiteSettingsData>({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data } = await api.get('/settings')
      const remote = data?.data
      return {
        company_info: {
          ...FALLBACK_SITE_SETTINGS.company_info,
          ...(remote?.company_info || {}),
        },
        policies: {
          ...FALLBACK_SITE_SETTINGS.policies,
          ...(remote?.policies || {}),
        },
        applications:
          Array.isArray(remote?.applications) && remote.applications.length > 0
            ? remote.applications
            : FALLBACK_SITE_SETTINGS.applications,
      }
    },
    initialData: FALLBACK_SITE_SETTINGS,
    staleTime: 60 * 1000,
  })
}
