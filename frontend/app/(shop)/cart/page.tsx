import type { Metadata } from 'next'
import { Metadata as NextMetadata } from 'next'
import Link from 'next/link'
import { CartPageClient } from './CartPageClient'

export const metadata: Metadata = {
  title: 'Shopping Cart | NVC',
}

export default function CartPage() {
  return <CartPageClient />
}
