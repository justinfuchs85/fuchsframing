import type { Metadata } from 'next'
import Link from 'next/link'
import { ClearCart } from './ClearCart'

export const metadata: Metadata = { title: 'Thank you', robots: { index: false } }

export default async function Thanks({ searchParams }: { searchParams: Promise<{ quote?: string; session_id?: string }> }) {
  const sp = await searchParams
  return (
    <div className="page-top">
      <div className="wrap narrow center-block">
        {sp.session_id ? <ClearCart /> : null}
        <h1>Thank you.</h1>
        <p className="lede">
          {sp.quote
            ? 'Your payment went through and your custom frame is officially on the schedule. I will email you as it comes together.'
            : 'Your order is in. A receipt is on its way to your email, and I will send another note when it ships or is ready for pickup.'}
        </p>
        <Link href="/shop" className="btn btn-ghost">Back to the shop</Link>
      </div>
    </div>
  )
}
