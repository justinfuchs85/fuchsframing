import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { payloadClient } from '@/lib/payload'
import { money } from '@/lib/format'
import { quoteSummary } from '@/lib/quoteSummary'

export const dynamic = 'force-dynamic'
// Private link: keep it out of search engines and don't leak it to other sites.
export const metadata: Metadata = { title: 'Your quote', robots: { index: false, follow: false }, referrer: 'no-referrer' }

export default async function QuoteReview({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(token)) notFound()

  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'quote-requests',
    where: { reviewToken: { equals: token } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const q = docs[0]
  if (!q || !['quoted', 'paid'].includes(q.status || '')) notFound()

  const rows = quoteSummary(q)
  const firstName = (q.name || '').split(' ')[0]
  const paid = q.status === 'paid'

  return (
    <div className="page-top">
      <div className="wrap narrow">
        <h1>{paid ? 'Paid, thank you.' : `Your quote${firstName ? `, ${firstName}` : ''}`}</h1>
        <p className="lede">
          {paid
            ? 'Your frame is on the schedule. I will email you as it comes together.'
            : 'Please look everything over before you pay. If anything is off, reply to my email and I will fix it first.'}
        </p>

        <div className="work-order quote-sheet">
          <div className="wo-head">
            <h2>{q.quoteTitle || 'Custom frame'}</h2>
            <span>Quote #{String(q.id).padStart(4, '0')}</span>
          </div>
          <dl className="spec">
            {rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
            {q.artworkPhoto ? (
              <div>
                <dt>Your photo</dt>
                <dd>Received</dd>
              </div>
            ) : null}
            <div className="spec-price">
              <dt>Price</dt>
              <dd>{money(q.quotedPrice)}</dd>
            </div>
          </dl>
          {q.message ? (
            <p className="wo-notes"><b>Your notes</b>{q.message}</p>
          ) : null}
          {q.quoteDetails ? (
            <p className="wo-notes"><b>Details</b>{q.quoteDetails}</p>
          ) : null}
          {!paid && q.paymentLink ? (
            <>
              <a href={q.paymentLink} className="btn btn-light btn-block">Looks right, pay {money(q.quotedPrice)}</a>
              <p className="pay-note">Secure payment by Stripe.{q.pickup ? '' : ' You’ll enter your shipping address on the next page.'}</p>
            </>
          ) : null}
        </div>

        <p className="small muted center quote-after">
          <Link href="/shipping-returns" className="text-link">Shipping &amp; returns</Link>
        </p>
      </div>
    </div>
  )
}
