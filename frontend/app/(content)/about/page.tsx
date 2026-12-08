import type { Metadata } from 'next'
import { AboutContentView } from '@/components/content/SiteContentViews'

export const metadata: Metadata = {
  title: 'About NVC | New Venture Corporation',
  description:
    'Learn about NVC (New Venture Corporation) — Pune-based electrical and LED lighting solutions provider since 2013.',
}

export default function AboutPage() {
  return <AboutContentView />
}
