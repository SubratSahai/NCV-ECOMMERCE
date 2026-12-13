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
  image_url?: string
}

export interface CertificateItem {
  id: string
  title: string
  issuer?: string
  reference_no?: string
  issue_date?: string
  category?: string
  file_url: string
  file_type: 'pdf' | 'image'
}

export interface SiteSettingsData {
  company_info: CompanyInfoSettings
  policies: PolicySettings
  applications: ApplicationItem[]
  certificates: CertificateItem[]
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
    { name: 'Home', slug: 'home', gradient: 'from-amber-700 via-orange-800 to-nvc-navy', image_url: '/images/products/cob-delta-rose.jpg' },
    { name: 'Offices', slug: 'offices', gradient: 'from-sky-700 via-blue-800 to-nvc-navy', image_url: '/images/products/panel-conceal-alu.jpg' },
    { name: 'Retail Stores', slug: 'retail-stores', gradient: 'from-purple-700 via-indigo-800 to-nvc-navy', image_url: '/images/products/cob-mov-metal.jpg' },
    { name: 'Factories', slug: 'factories', gradient: 'from-slate-600 via-slate-800 to-nvc-navy', image_url: '/images/products/high-bay.jpg' },
    { name: 'Warehouses', slug: 'warehouses', gradient: 'from-zinc-600 via-stone-800 to-nvc-navy', image_url: '/images/products/flood-back-chowk.jpg' },
    { name: 'Workshops', slug: 'workshops', gradient: 'from-cyan-700 via-teal-800 to-nvc-navy', image_url: '/images/products/batten-t5.jpg' },
    { name: 'Roads & Highways', slug: 'roads-and-highways', gradient: 'from-blue-700 via-slate-800 to-nvc-navy', image_url: '/images/products/street-light.jpg' },
    { name: 'Hotels & Hospitality', slug: 'hotels-and-hospitality', gradient: 'from-rose-700 via-amber-900 to-nvc-navy', image_url: '/images/products/foot-lamp.jpg' },
    { name: 'Real Estate', slug: 'real-estate', gradient: 'from-indigo-700 via-blue-900 to-nvc-navy', image_url: '/images/products/panel-surface-alu.jpg' },
    { name: 'Outdoor & Garden', slug: 'outdoor-and-garden', gradient: 'from-emerald-700 via-green-900 to-nvc-navy', image_url: '/images/products/flood-rgb.jpg' },
  ],
  certificates: [
    {
      id: 'cert-bis-led',
      title: 'BIS CRS Licence — Fixed General Purpose LED Luminaires',
      issuer: 'Bureau of Indian Standards (Govt. of India)',
      reference_no: 'R-71052329 (IS 10322 Part 5/Sec 1)',
      issue_date: '25 Nov 2026 (Valid till 24 Nov 2031)',
      category: 'Quality & BIS',
      file_url: '/certificates/led-tubelight-certificate.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-udyam',
      title: 'MSME Udyam Registration Certificate',
      issuer: 'Ministry of Micro, Small & Medium Enterprises, Govt. of India',
      reference_no: 'UDYAM-MH-26-0278991',
      issue_date: '23 Jun 2022',
      category: 'Government Registration',
      file_url: '/certificates/udyam-registration-certificate.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-mhada',
      title: 'MHADA Product Approval — LUCASTA LED LIGHTS',
      issuer: 'Maharashtra Housing & Area Development Authority',
      reference_no: 'CE-I/EE/Elect./A/1013/2024',
      issue_date: '16 May 2024',
      category: 'Housing & Municipal Approvals',
      file_url: '/certificates/mhada-lucasta-approval.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-pcmc',
      title: 'PCMC Material Approval — Outdoor LED Luminaires',
      issuer: 'Pimpri Chinchwad Municipal Corporation (PCMC)',
      reference_no: 'Ele/HO/TS-3/43/2024',
      issue_date: '13 Jun 2024',
      category: 'Housing & Municipal Approvals',
      file_url: '/certificates/pcmc-approval-lucasta.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-ireps',
      title: 'Central Railway (IR-EPS) Approved Supplier Registration',
      issuer: 'Central Railway, C.S.M.T., Mumbai',
      reference_no: 'Reg. No. 1072506 (Category E)',
      issue_date: '21 Jun 2023',
      category: 'Indian Railways',
      file_url: '/certificates/ir-eps-registration.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-cr-kyn-lnl',
      title: 'Work Completion Certificate — Kalyan–Lonavala Section',
      issuer: 'Central Railway (SSE/PSI/LNL, Lonavala)',
      reference_no: 'No. LTD.LNL.123',
      issue_date: '04 May 2026',
      category: 'Indian Railways',
      file_url: '/certificates/kalyan-lonavla-work-completion.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-cr-lnl-dd',
      title: 'Work Completion Report — Lonavala–Daund Section',
      issuer: 'Central Railway (SSE/EM/GPR, Pune)',
      reference_no: 'GEMC-511687791882098',
      issue_date: '30 Jul 2024',
      category: 'Indian Railways',
      file_url: '/certificates/lonavla-daund-work-completion.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-cr-miraj',
      title: 'Work Completion Certificate — Karad–Miraj Section',
      issuer: 'Central Railway (SSE/EM, Miraj)',
      reference_no: 'GEMC-511687778909067',
      issue_date: '08 Mar 2024',
      category: 'Indian Railways',
      file_url: '/certificates/miraj-work-completion.pdf',
      file_type: 'pdf',
    },
    {
      id: 'cert-cr-satara',
      title: 'Work Completion Certificate — Pune–Satara–Karad Section',
      issuer: 'Central Railway (SSE/EM, Satara)',
      reference_no: 'GEMC-511687782665975',
      issue_date: '11 Mar 2024',
      category: 'Indian Railways',
      file_url: '/certificates/satara-work-completion.pdf',
      file_type: 'pdf',
    },
  ],
}

export function useSiteSettings() {
  const query = useQuery<SiteSettingsData>({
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
        certificates: Array.isArray(remote?.certificates)
          ? remote.certificates
          : FALLBACK_SITE_SETTINGS.certificates,
      }
    },
    placeholderData: FALLBACK_SITE_SETTINGS,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  })

  return {
    ...query,
    data: query.data ?? FALLBACK_SITE_SETTINGS,
  }
}
