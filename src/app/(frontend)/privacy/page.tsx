import type { Metadata } from 'next'
import { payloadClient } from '@/lib/payload'
import { PolicyPage } from '../components/PolicyPage'
import { PRIVACY_DEFAULT } from '@/globals/policyDefaults'

export const metadata: Metadata = { title: 'Privacy', description: 'How Fuchs Framing handles the information you share when you order or request a quote.' }
export const revalidate = 60

export default async function Privacy() {
  const payload = await payloadClient()
  const p = await payload.findGlobal({ slug: 'policies' }).catch(() => null)
  return <PolicyPage title="Privacy" text={p?.privacy || PRIVACY_DEFAULT} updated={p?.updatedAt} />
}
