import type { CollectionConfig } from 'payload'
import { getStripe } from '../lib/stripe'
import { WOODS } from './Products'

export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  labels: { singular: 'Custom quote', plural: 'Custom quotes' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'artworkSize', 'woodPreference', 'status', 'quotedPrice', 'createdAt'],
    group: 'Shop',
    description:
      'Requests from the Custom Framing form. To quote one: enter a price, set status to "Quoted" and save. A Stripe payment link is created for you to send.',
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
        const needsLink =
          data.status === 'quoted' && data.quotedPrice && data.quotedPrice > 0 &&
          (!data.paymentLink || data.quotedPrice !== originalDoc?.quotedPrice)
        if (!needsLink) return data

        const stripe = getStripe()
        if (!stripe) return data

        const name = data.quoteTitle || `Custom frame for ${data.name}`
        const price = await stripe.prices.create({
          currency: 'usd',
          unit_amount: Math.round(data.quotedPrice * 100),
          product_data: { name },
        })
        const link = await stripe.paymentLinks.create({
          line_items: [{ price: price.id, quantity: 1 }],
          metadata: { quoteId: String(originalDoc?.id ?? '') },
          payment_intent_data: { metadata: { quoteId: String(originalDoc?.id ?? '') } },
          shipping_address_collection: { allowed_countries: ['US'] },
          phone_number_collection: { enabled: true },
          automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
          after_completion: {
            type: 'redirect',
            redirect: { url: `${process.env.NEXT_PUBLIC_SERVER_URL}/thanks?quote=1` },
          },
        })
        // Retire the previous link if the price changed.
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
        { name: 'quoteTitle', type: 'text', admin: { description: 'What the customer sees at checkout, e.g. "Walnut float frame, 24x36"' } },
      ],
    },
    {
      name: 'paymentLink',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Copy this into your reply to the customer.',
        condition: (d) => Boolean(d?.paymentLink),
      },
    },
    { name: 'stripePaymentLinkId', type: 'text', admin: { hidden: true } },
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
        {
          name: 'artworkType',
          type: 'select',
          options: [
            { label: 'Print or photo', value: 'print' },
            { label: 'Canvas', value: 'canvas' },
            { label: 'Original on paper', value: 'paper' },
            { label: 'Object / memorabilia', value: 'object' },
            { label: 'Not sure', value: 'unsure' },
          ],
        },
        { name: 'artworkSize', type: 'text', admin: { description: 'Width x height, inches' } },
        { name: 'woodPreference', type: 'select', options: [...WOODS, { label: 'Help me choose', value: 'help' }] },
      ],
    },
    { name: 'neededBy', type: 'text' },
    { name: 'pickup', type: 'checkbox', label: 'Local pickup in Grand Rapids' },
    { name: 'message', type: 'textarea' },
    { name: 'artworkPhoto', type: 'upload', relationTo: 'quote-photos' },
    { name: 'privateNotes', type: 'textarea', admin: { description: 'Only you see this' } },
  ],
}
