import type { Metadata } from 'next'
import { PolicyContentView } from '@/components/content/SiteContentViews'

export const metadata: Metadata = { title: 'Terms & Conditions | NVC' }

export default function TermsPage() {
  return (
    <PolicyContentView
      title="Terms & Conditions"
      policyKey="terms_content"
      extraHeading="Warranty & Replacement Terms"
    />
  )
}
