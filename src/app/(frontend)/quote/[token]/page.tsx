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

        <h2 className="quote-title">{q.quoteTitle || 'Custom frame'}</h2>
        <dl className="specs">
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
        </dl>

        {q.message ? (
          <div className="quote-notes">
            <h3>Your notes</h3>
            <p>{q.message}</p>
          </div>
        ) : null}
        {q.quoteDetails ? (
          <div className="quote-notes">
            <h3>Details</h3>
            <p>{q.quoteDetails}</p>
          </div>
        ) : null}

        <dl className="specs quote-total">
          <div>
            <dt>Price</dt>
            <dd>{money(q.quotedPrice)}</dd>
          </div>
        </dl>

        {!paid && q.paymentLink ? (
          <>
            <a href={q.paymentLink} className="btn btn-block">Looks right, pay {money(q.quotedPrice)}</a>
            <p className="small muted center">Secure payment by Stripe. {q.pickup ? '' : 'You will enter your shipping address on the next page.'}</p>
          </>
        ) : null}
        <p className="small muted center">
          <Link href="/shipping-returns">Shipping &amp; returns</Link>
        </p>
      </div>
    </div>
  )
}
