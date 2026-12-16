import type Stripe from 'stripe'
import { payloadClient } from '@/lib/payload'
import { getStripe } from '@/lib/stripe'
import { money } from '@/lib/format'
import { sql } from '@payloadcms/db-postgres'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Stripe → Payload. Point a Stripe webhook at https://fuchsframing.com/webhooks/stripe
 * listening for `checkout.session.completed`. Creates the Order, marks a custom quote
 * paid, decrements stock, and emails you if Resend is set up.
 */
export async function POST(req: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) {
    console.error('Stripe webhook: STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET missing')
    return new Response('Stripe not configured', { status: 500 })
  }

  const body = await req.text()
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, req.headers.get('stripe-signature') || '', secret)
  } catch (err) {
    console.error('Stripe webhook rejected: bad signature. Check STRIPE_WEBHOOK_SECRET.', (err as Error).message)
    return new Response(`Bad signature: ${(err as Error).message}`, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') return Response.json({ ignored: event.type })

  const payload = await payloadClient()
  const session = await stripe.checkout.sessions.retrieve((event.data.object as Stripe.Checkout.Session).id, {
    expand: ['line_items.data.price.product', 'shipping_cost.shipping_rate'],
  })
  if (session.payment_status !== 'paid') return Response.json({ skipped: 'unpaid' })

  // Idempotency: Stripe can deliver the same event more than once.
  const dupe = await payload.find({ collection: 'orders', where: { stripeSessionId: { equals: session.id } }, limit: 1 })
  if (dupe.docs.length) return Response.json({ ok: true, duplicate: true })

  const quoteId = session.metadata?.quoteId || (await quoteIdFromPaymentLink(stripe, session))

  const items = (session.line_items?.data || []).map((li) => {
    const prod = li.price?.product as Stripe.Product | undefined
    const pid = prod?.metadata?.productId
    return {
      product: pid ? Number(pid) || (pid as any) : undefined,
      title: li.description || prod?.name || 'Item',
      quantity: li.quantity || 1,
      unitPrice: (li.price?.unit_amount || 0) / 100,
    }
  })

  const ship: any = (session as any).collected_information?.shipping_details || (session as any).shipping_details
  const rate = session.shipping_cost?.shipping_rate as Stripe.ShippingRate | undefined
  const pickup = /pickup/i.test(rate?.display_name || '')
  const addr = ship?.address
  const address = addr
    ? [ship.name, addr.line1, addr.line2, `${addr.city}, ${addr.state} ${addr.postal_code}`].filter(Boolean).join('\n')
    : ''

  // Sequence-based, so simultaneous orders can't collide and numbers never repeat.
  const seq = await (payload.db as any).drizzle.execute(sql`select nextval('fuchsframing.order_number_seq') as n`)
  const orderNumber = `FF-${seq.rows[0].n}`

  // One-of-a-kind frames: stock is checked when checkout starts but not held,
  // so two people can pay for the last one. Flag it instead of failing silently.
  const oversold: string[] = []
  for (const it of items) {
    if (!it.product) continue
    const p = await payload.findByID({ collection: 'products', id: it.product, depth: 0 }).catch(() => null)
    if (p && p.availability === 'in-stock' && (p.stock ?? 0) < it.quantity) oversold.push(p.title)
  }
  if (oversold.length) payload.logger.warn(`Order ${orderNumber} oversold: ${oversold.join(', ')}`)

  const order = await payload.create({
    collection: 'orders',
    overrideAccess: true,
    data: {
      orderNumber,
      status: 'paid',
      customerName: session.customer_details?.name || ship?.name || '',
      email: session.customer_details?.email || '',
      phone: session.customer_details?.phone || '',
      items,
      subtotal: (session.amount_subtotal || 0) / 100,
      shipping: (session.shipping_cost?.amount_total || 0) / 100,
      tax: (session.total_details?.amount_tax || 0) / 100,
      total: (session.amount_total || 0) / 100,
      fulfillment: pickup ? 'pickup' : 'ship',
      shippingAddress: address,
      quote: quoteId ? Number(quoteId) || (quoteId as any) : undefined,
      stripeSessionId: session.id,
      stripePaymentIntent: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id,
      notes: oversold.length
        ? `OVERSOLD: ${oversold.join(', ')} was already sold when this payment came in. Refund it in Stripe or offer to build another.`
        : undefined,
    },
  })

  // Take sold pieces off the shelf.
  for (const it of items) {
    if (!it.product) continue
    const p = await payload.findByID({ collection: 'products', id: it.product, depth: 0 }).catch(() => null)
    if (p && p.availability === 'in-stock') {
      await payload.update({ collection: 'products', id: p.id, data: { stock: Math.max(0, (p.stock ?? 0) - it.quantity) } })
    }
  }

  if (quoteId) {
    await payload.update({ collection: 'quote-requests', id: quoteId, data: { status: 'paid' } }).catch(() => null)
  }

  if (process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL) {
    await payload
      .sendEmail({
        to: process.env.NOTIFY_EMAIL,
        subject: `${oversold.length ? 'OVERSOLD ' : ''}New order ${orderNumber}: ${money(order.total)}${pickup ? ' (pickup)' : ''}`,
        text: [
          `${order.customerName} <${order.email}>`,
          '',
          ...items.map((i) => `${i.quantity} × ${i.title} @ ${money(i.unitPrice)}`),
          '',
          `Total: ${money(order.total)}`,
          ...(oversold.length ? ['', `OVERSOLD: ${oversold.join(', ')} was already sold. Refund in Stripe or offer to build another.`] : []),
          pickup ? 'Local pickup' : `Ship to:\n${address}`,
          '',
          `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/collections/orders/${order.id}`,
        ].join('\n'),
      })
      .catch((e: unknown) => payload.logger.error(e))
  }

  return Response.json({ ok: true, order: orderNumber })
}

async function quoteIdFromPaymentLink(stripe: Stripe, session: Stripe.Checkout.Session) {
  if (!session.payment_link) return undefined
  const id = typeof session.payment_link === 'string' ? session.payment_link : session.payment_link.id
  const link = await stripe.paymentLinks.retrieve(id).catch(() => null)
  return link?.metadata?.quoteId || undefined
}
