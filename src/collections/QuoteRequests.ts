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
    defaultColumns: ['name', 'priority', 'readyBy', 'status', 'quotedPrice', 'artworkSize', 'createdAt'],
    group: 'Shop',
    description:
      'Requests from the Custom Framing form, plus quotes you write up yourself (Create New). To quote one: fill in the Your quote section, set status to "Quoted" and save. Then send the customer the review link.',
  },
  access: {
    // Logged-in admins can write up a quote themselves (e.g. met someone in person).
    // The public form creates these through a server action (local API), not REST.
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation }) => {
        // Every quote gets an unguessable review link the customer can open without an account.
        if (!data.reviewToken && !originalDoc?.reviewToken) data.reviewToken = crypto.randomBytes(18).toString('base64url')
        const token = data.reviewToken || originalDoc?.reviewToken
        data.reviewUrl = `${siteUrl()}/quote/${token}`

        // Start the quote from what the customer asked for.
        if (data.status === 'quoted') {
          if (!data.finalSize && data.artworkSize) data.finalSize = data.artworkSize
          if (!data.quotedWood && data.woodPreference && data.woodPreference !== 'help') data.quotedWood = data.woodPreference
        }

        // A brand-new quote has no ID yet, and the payment link needs one to mark the
        // quote paid. The afterChange hook below makes the link right after the first save.
        if (operation === 'create') return data

        // Saves can carry only some fields (e.g. a status change), so read the whole quote.
        const q: Record<string, any> = { ...(originalDoc ?? {}), ...data }
        const changed = (k: string) => (q[k] ?? null) !== (originalDoc?.[k] ?? null)
        const needsLink =
          q.status === 'quoted' && q.quotedPrice && q.quotedPrice > 0 &&
          (!q.paymentLink || QUOTE_FIELDS.some(changed))
        if (!needsLink) return data

        const stripe = getStripe()
        if (!stripe) return data

        const id = String(originalDoc?.id ?? '')
        const name = q.quoteTitle || `Custom frame for ${q.name}`
        const summary = quoteSummaryText(q)
        const woodLabel = WOODS.find((w) => w.value === (q.quotedWood || q.woodPreference))?.label
        // Stripe metadata values max out at 500 characters.
        const clip = (v: unknown) => (v == null || v === '' ? undefined : String(v).slice(0, 500))
        const metadata = Object.fromEntries(
          Object.entries({
            quoteId: id,
            customer: q.name,
            email: q.email,
            phone: q.phone,
            frameType: FRAME_TYPES.find((f) => f.value === q.frameType)?.label,
            size: q.finalSize || q.artworkSize,
            wood: woodLabel,
            artworkType: ARTWORK_TYPES.find((a) => a.value === q.artworkType)?.label,
            requestedBy: q.neededBy,
            readyBy: q.readyBy ? String(q.readyBy).slice(0, 10) : undefined,
            delivery: q.pickup ? 'Local pickup' : 'Ship',
            customerNotes: q.message,
            yourDetails: q.quoteDetails,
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
          unit_amount: Math.round(q.quotedPrice * 100),
          product: product.id,
        })
        const link = await stripe.paymentLinks.create({
          line_items: [{ price: price.id, quantity: 1 }],
          metadata: { quoteId: id },
          payment_intent_data: {
            // Shows as the payment's description in the Stripe dashboard.
            description: [`Quote #${id}`, q.name, name].filter(Boolean).join(' · ').slice(0, 1000),
            metadata,
          },
          // Shown right above the Pay button, for anyone who opens the Stripe link directly.
          custom_text: {
            submit: {
              message: `Please check before paying. ${summary}`.slice(0, 1200),
            },
          },
          ...(q.pickup ? {} : { shipping_address_collection: { allowed_countries: ['US'] } }),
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
    afterChange: [
      async ({ doc, operation, req }) => {
        // Quote written up in the admin and saved straight as "Quoted": now that it has
        // an ID, re-save it so beforeChange creates the payment link.
        if (operation !== 'create' || doc.status !== 'quoted' || !doc.quotedPrice || doc.paymentLink) return doc
        if (req.context?.quoteLinkPass) return doc
        await req.payload.update({
          collection: 'quote-requests',
          id: doc.id,
          data: { status: 'quoted' },
          req,
          context: { quoteLinkPass: true },
        })
        return doc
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
        {
          name: 'priority',
          type: 'select',
          defaultValue: 'normal',
          options: [
            { label: 'Rush', value: 'rush' },
            { label: 'High', value: 'high' },
            { label: 'Normal', value: 'normal' },
            { label: 'Low', value: 'low' },
          ],
          admin: { description: 'Printed big on the work order' },
        },
      ],
    },
    { name: 'workOrder', type: 'ui', admin: { components: { Field: '/components/admin/WorkOrderButton#WorkOrderButton' } } },
    { name: 'priceCheck', type: 'ui', admin: { components: { Field: '/components/admin/PriceCheck#PriceCheck' } } },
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
          type: 'row',
          admin: { condition: (d) => d?.frameType !== 'float' },
          fields: [
            {
              name: 'faceWidth',
              label: 'Face width',
              type: 'select',
              defaultValue: '1.5',
              options: [
                { label: '1 in', value: '1' },
                { label: '1½ in', value: '1.5' },
                { label: '2 in', value: '2' },
              ],
            },
            {
              name: 'matBorder',
              label: 'Mat',
              type: 'select',
              defaultValue: '0',
              options: [
                { label: 'No mat', value: '0' },
                { label: '2 in border', value: '2' },
                { label: '3 in border', value: '3' },
                { label: 'Custom, fit a frame size', value: 'custom' },
              ],
              admin: { description: 'Standard borders unless you or the customer want a specific frame size' },
            },
          ],
        },
        {
          type: 'row',
          admin: { condition: (d, sib) => sib?.matBorder === 'custom' && d?.frameType !== 'float' },
          fields: [
            {
              name: 'matFrameSize',
              label: 'Frame size to fit',
              type: 'text',
              admin: { description: 'What the frame holds, the outside of the mat. Width x height, e.g. 16x20. The borders work out from the art size.' },
            },
            {
              name: 'matWeight',
              label: 'Bottom weighting',
              type: 'select',
              defaultValue: '0',
              options: [
                { label: 'Even top and bottom', value: '0' },
                { label: '¼ in heavier bottom', value: '0.25' },
                { label: '½ in heavier bottom', value: '0.5' },
                { label: '1 in heavier bottom', value: '1' },
              ],
            },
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
      label: 'What they asked for (from the form, or fill in yourself)',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'email', type: 'email', admin: { description: 'Optional for quotes you write up yourself' } },
            { name: 'phone', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'artworkType', type: 'select', options: ARTWORK_TYPES },
            { name: 'artworkSize', type: 'text', admin: { description: 'Width x height, inches' } },
            {
              name: 'canvasDepth',
              label: 'Canvas depth (in)',
              type: 'number',
              min: 0.25,
              max: 4,
              admin: { step: 0.125, condition: (d) => d?.artworkType === 'canvas' || d?.frameType === 'float', description: 'Front to back. Sets the float board width.' },
            },
            { name: 'frameSize', label: 'Frame size they asked for', type: 'text', admin: { description: 'Blank means size it to the art' } },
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
