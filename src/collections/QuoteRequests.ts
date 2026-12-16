import crypto from 'crypto'
import type { CollectionConfig } from 'payload'
import { getStripe } from '../lib/stripe'
import { WOODS } from './Products'
import { ARTWORK_TYPES, FRAME_TYPES, quoteSummaryText } from '../lib/quoteSummary'

const siteUrl = () => process.env.NEXT_PUBLIC_SERVER_URL || 'https://fuchsframing.com'

// Anything the customer sees on the review page or in Stripe. Changing one of
// these after quoting makes a fresh payment link, so the link always matches.
const QUOTE_FIELDS = ['quotedPrice', 'quoteTitle', 'quoteDetails', 'frameType', 'finalSize', 'quotedWood', 'readyBy', 'pickup', 'artworkType', 'neededBy', 'message'] as const

export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  labels: { singular: 'Custom quote', plural: 'Custom quotes' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'artworkSize', 'woodPreference', 'status', 'quotedPrice', 'createdAt'],
    group: 'Shop',
    description:
      'Requests from the Custom Framing form. To quote one: fill in the Your quote section, set status to "Quoted" and save. Then send the customer the review link.',
  },
  access: {
    // The public form creates these through a server action (local API), not REST.
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc }) => {
        // Every quote gets an unguessable review link the customer can open without an account.
        if (!data.reviewToken && !originalDoc?.reviewToken) data.reviewToken = crypto.randomBytes(18).toString('base64url')
        const token = data.reviewToken || originalDoc?.reviewToken
        data.reviewUrl = `${siteUrl()}/quote/${token}`

        // Start the quote from what the customer asked for.
        if (data.status === 'quoted') {
          if (!data.finalSize && data.artworkSize) data.finalSize = data.artworkSize
          if (!data.quotedWood && data.woodPreference && data.woodPreference !== 'help') data.quotedWood = data.woodPreference
        }

        const changed = (k: string) => (data[k] ?? null) !== (originalDoc?.[k] ?? null)
        const needsLink =
          data.status === 'quoted' && data.quotedPrice && data.quotedPrice > 0 &&
          (!data.paymentLink || QUOTE_FIELDS.some(changed))
        if (!needsLink) return data

        const stripe = getStripe()
        if (!stripe) return data

        const id = String(originalDoc?.id ?? '')
        const name = data.quoteTitle || `Custom frame for ${data.name}`
        const summary = quoteSummaryText(data)
        const woodLabel = WOODS.find((w) => w.value === (data.quotedWood || data.woodPreference))?.label
        // Stripe metadata values max out at 500 characters.
        const clip = (v: unknown) => (v == null || v === '' ? undefined : String(v).slice(0, 500))
        const metadata = Object.fromEntries(
          Object.entries({
            quoteId: id,
            customer: data.name,
            email: data.email,
            phone: data.phone,
            frameType: FRAME_TYPES.find((f) => f.value === data.frameType)?.label,
            size: data.finalSize || data.artworkSize,
            wood: woodLabel,
            artworkType: ARTWORK_TYPES.find((a) => a.value === data.artworkType)?.label,
            requestedBy: data.neededBy,
            readyBy: data.readyBy ? String(data.readyBy).slice(0, 10) : undefined,
            delivery: data.pickup ? 'Local pickup' : 'Ship',
            customerNotes: data.message,
            yourDetails: data.quoteDetails,
            admin: id ? `${siteUrl()}/admin/collections/quote-requests/${id}` : undefined,
          }).map(([k, v]) => [k, clip(v)]).filter(([, v]) => v),
        ) as Record<string, string>

        // Customers see the product name and description on Stripe's checkout page and receipt.
        const product = await stripe.products.create({
          name,
          description: summary.slice(0, 1000),
          metadata: { quoteId: id },
        })
        const price = await stripe.prices.create({
          currency: 'usd',
          unit_amount: Math.round(data.quotedPrice * 100),
          product: product.id,
        })
        const link = await stripe.paymentLinks.create({
          line_items: [{ price: price.id, quantity: 1 }],
          metadata: { quoteId: id },
          payment_intent_data: {
            // Shows as the payment's description in the Stripe dashboard.
            description: [`Quote #${id}`, data.name, name].filter(Boolean).join(' · ').slice(0, 1000),
            metadata,
          },
          // Shown right above the Pay button, for anyone who opens the Stripe link directly.
          custom_text: {
            submit: {
              message: `Please check before paying. ${summary}`.slice(0, 1200),
            },
          },
          ...(data.pickup ? {} : { shipping_address_collection: { allowed_countries: ['US'] } }),
          phone_number_collection: { enabled: true },
          automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
          after_completion: {
            type: 'redirect',
            redirect: { url: `${siteUrl()}/thanks?quote=1` },
          },
        })
        // Retire the previous link so the customer can only pay for the current quote.
        if (originalDoc?.stripePaymentLinkId && originalDoc.stripePaymentLinkId !== link.id) {
          await stripe.paymentLinks.update(originalDoc.stripePaymentLinkId, { active: false }).catch(() => {})
        }
        return { ...data, paymentLink: link.url, stripePaymentLinkId: link.id }
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          defaultValue: 'new',
          options: [
            { label: 'New', value: 'new' },
            { label: 'Quoted', value: 'quoted' },
            { label: 'Paid', value: 'paid' },
            { label: 'Declined / closed', value: 'closed' },
          ],
        },
        { name: 'quotedPrice', type: 'number', min: 0, admin: { description: 'USD, before tax' } },
      ],
    },
    {
      name: 'reviewUrl',
      type: 'text',
      label: 'Review link (send this to the customer)',
      admin: {
        readOnly: true,
        description: 'Shows the customer every detail of the quote with a button to pay. Send this instead of the Stripe link.',
        condition: (d) => Boolean(d?.paymentLink),
      },
    },
    {
      type: 'collapsible',
      label: 'Your quote (what the customer reviews before paying)',
      admin: { initCollapsed: false },
      fields: [
        { name: 'quoteTitle', type: 'text', admin: { description: 'Headline on the review page and at checkout, e.g. "Walnut float frame, 24x36"' } },
        {
          type: 'row',
          fields: [
            { name: 'frameType', type: 'select', options: FRAME_TYPES },
            { name: 'finalSize', type: 'text', admin: { description: 'Starts as the size they sent. Width x height, inches' } },
            { name: 'quotedWood', label: 'Wood', type: 'select', options: WOODS, admin: { description: 'Starts as the wood they picked' } },
          ],
        },
        {
          name: 'readyBy',
          label: 'Your delivery / ready date',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'MMM d, yyyy' }, description: 'When it ships, or is ready for pickup' },
        },
        {
          name: 'quoteDetails',
          type: 'textarea',
          admin: { description: 'Anything else they should confirm, e.g. "1.5 in moulding, UV acrylic, wire hanger."' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Payment',
      admin: { initCollapsed: true, condition: (d) => Boolean(d?.paymentLink) },
      fields: [
        { name: 'paymentLink', type: 'text', admin: { readOnly: true, description: 'Direct Stripe link. The review link above is better to send.' } },
        { name: 'stripePaymentLinkId', type: 'text', admin: { hidden: true } },
        { name: 'reviewToken', type: 'text', unique: true, index: true, admin: { hidden: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'What they asked for',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'email', type: 'email', required: true },
            { name: 'phone', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'artworkType', type: 'select', options: ARTWORK_TYPES },
            { name: 'artworkSize', type: 'text', admin: { description: 'Width x height, inches' } },
            { name: 'woodPreference', type: 'select', options: [...WOODS, { label: 'Help me choose', value: 'help' }] },
          ],
        },
        { name: 'neededBy', type: 'text' },
        { name: 'pickup', type: 'checkbox', label: 'Local pickup in Grand Rapids' },
        { name: 'message', type: 'textarea', label: 'Their notes / special instructions' },
        { name: 'artworkPhoto', type: 'upload', relationTo: 'quote-photos' },
      ],
    },
    { name: 'privateNotes', type: 'textarea', admin: { description: 'Only you see this' } },
  ],
}
