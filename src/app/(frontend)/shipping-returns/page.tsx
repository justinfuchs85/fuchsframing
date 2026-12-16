import type { Metadata } from 'next'
import { payloadClient } from '@/lib/payload'
import { PolicyPage } from '../components/PolicyPage'
import { SHIPPING_RETURNS_DEFAULT } from '@/globals/policyDefaults'

export const metadata: Metadata = { title: 'Shipping & returns', description: 'Shipping, local pickup and return policy for Fuchs Framing handmade wood frames.' }
export const revalidate = 60

export default async function ShippingReturns() {
  const payload = await payloadClient()
  const p = await payload.findGlobal({ slug: 'policies' }).catch(() => null)
  return <PolicyPage title="Shipping & returns" text={p?.shippingReturns || SHIPPING_RETURNS_DEFAULT} updated={p?.updatedAt} />
}
