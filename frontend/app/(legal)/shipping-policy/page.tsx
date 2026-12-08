import type { Metadata } from 'next'
import { PolicyContentView } from '@/components/content/SiteContentViews'

export const metadata: Metadata = { title: 'Shipping Policy | NVC' }

export default function ShippingPolicyPage() {
  return <PolicyContentView title="Shipping Policy" policyKey="shipping_content" />
}
