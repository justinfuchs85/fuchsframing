'use server'
import type Stripe from 'stripe'
import { payloadClient } from '@/lib/payload'
import { getStripe } from '@/lib/stripe'

type Line = { id: string | number; qty: number }

/** Re-prices the cart from the database (never trusts the browser) and opens Stripe Checkout. */
export async function startCheckout(lines: Line[]): Promise<{ url?: string; error?: string }> {
  const stripe = getStripe()
  if (!stripe) return { error: 'Checkout is not set up yet.' }
  if (!lines?.length) return { error: 'Your cart is empty.' }

  const payload = await payloadClient()
  const settings = await payload.findGlobal({ slug: 'settings' })
  if (settings.shopClosed) return { error: 'The shop is closed for orders right now.' }

  const ids = lines.map((l) => l.id)
  const { docs } = await payload.find({ collection: 'products', where: { id: { in: ids } }, limit: 100, depth: 0 })

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = []
  let subtotal = 0
  for (const l of lines) {
    const p = docs.find((d) => String(d.id) === String(l.id))
    if (!p) return { error: 'Something in your cart is no longer available. Please remove it and try again.' }
    if (p.availability === 'quote') return { error: `${p.title} needs a custom quote.` }
    const qty = Math.max(1, Math.floor(l.qty))
    if (p.availability === 'in-stock' && (p.stock ?? 0) < qty) {
      return { error: (p.stock ?? 0) > 0 ? `Only ${p.stock} left of ${p.title}.` : `${p.title} just sold out.` }
    }
    subtotal += p.price * qty
    line_items.push({
      quantity: qty,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(p.price * 100),
        product_data: {
          name: p.title,
          description: [p.size, p.availability === 'made-to-order' ? p.leadTime || 'Made to order' : null].filter(Boolean).join(' · ') || undefined,
          metadata: { productId: String(p.id) },
        },
      },
    })
  }

  const freeShip = settings.freeShippingOver && subtotal >= settings.freeShippingOver
  const shipCents = freeShip ? 0 : Math.round((settings.shippingRate ?? 15) * 100)
  const shipping_options: Stripe.Checkout.SessionCreateParams.ShippingOption[] = [
    {
      shipping_rate_data: {
        type: 'fixed_amount',
        display_name: freeShip ? 'Free shipping' : 'Shipping (US)',
        fixed_amount: { amount: shipCents, currency: 'usd' },
        delivery_estimate: { minimum: { unit: 'business_day', value: 3 }, maximum: { unit: 'business_day', value: 8 } },
      },
    },
  ]
  if (settings.localPickup) {
    shipping_options.push({
      shipping_rate_data: { type: 'fixed_amount', display_name: 'Local pickup, Grand Rapids', fixed_amount: { amount: 0, currency: 'usd' } },
    })
  }

  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items,
    shipping_options,
    shipping_address_collection: { allowed_countries: ['US'] },
    phone_number_collection: { enabled: true },
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
    metadata: { kind: 'cart' },
    payment_intent_data: {
      // Readable summary in the Stripe dashboard's payment list and detail page.
      description: `Shop order · ${line_items.map((li) => `${li.quantity}× ${li.price_data?.product_data?.name}`).join(', ')}`.slice(0, 1000),
      metadata: { kind: 'cart', items: docs.map((d) => `${d.title} (#${d.id})`).join('; ').slice(0, 500) },
    },
    // Stripe's minimum. Keeps abandoned checkouts from lingering for 24 hours,
    // which narrows the window for two people paying for the same frame.
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60, // 30 is the minimum; 1 extra for clock drift
    success_url: `${base}/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/cart`,
  })
  return { url: session.url! }
}
