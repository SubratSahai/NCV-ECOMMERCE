import type { Metadata } from 'next'
import { PolicyContentView } from '@/components/content/SiteContentViews'

export const metadata: Metadata = { title: 'Privacy Policy | NVC' }

export default function PrivacyPolicyPage() {
  return <PolicyContentView title="Privacy Policy" policyKey="privacy_content" />
}
