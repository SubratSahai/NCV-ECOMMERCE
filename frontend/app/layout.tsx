import type { Metadata } from 'next'
import { Manrope, Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Toaster } from 'sonner'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'NVC Electrical & Lighting Solutions',
    template: '%s | NVC',
  },
  description:
    'Your Trusted Destination for Electrical & Lighting Solutions. Quality products, bulk orders, and B2B solutions from NVC — Pune.',
  icons: {
    icon: '/images/logo.jpg',
    shortcut: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
  keywords: [
    'LED lighting',
    'electrical solutions',
    'energy meters',
    'LUCASTA',
    'NVC',
    'bulk orders',
    'B2B electrical',
    'industrial lighting',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://nvc.co.in',
    siteName: 'NVC Electrical & Lighting Solutions',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-nvc-grey font-inter antialiased">
        <Providers>
          <StorefrontShell>{children}</StorefrontShell>
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  )
}
