import type { Metadata } from 'next'
import { PolicyContentView } from '@/components/content/SiteContentViews'

export const metadata: Metadata = { title: 'Refund & Cancellation Policy | NVC' }

export default function RefundPolicyPage() {
  return (
    <PolicyContentView
      title="Refund & Return Policy"
      policyKey="refund_content"
      extraHeading="Warranty Replacement Rules"
    />
  )
}
