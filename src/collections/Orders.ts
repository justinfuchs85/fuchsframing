import type { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'customerName', 'total', 'status', 'createdAt'],
    group: 'Shop',
  },
  access: {
    // Orders are only created by the Stripe webhook (server-side, local API).
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'orderNumber', type: 'text', required: true, unique: true, admin: { readOnly: true } },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'paid',
          options: [
            { label: 'Paid', value: 'paid' },
            { label: 'In the shop', value: 'building' },
            { label: 'Ready for pickup', value: 'ready' },
            { label: 'Shipped', value: 'shipped' },
            { label: 'Delivered / picked up', value: 'complete' },
            { label: 'Refunded / cancelled', value: 'cancelled' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'customerName', type: 'text' },
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products' },
        { name: 'title', type: 'text' },
        { name: 'quantity', type: 'number' },
        { name: 'unitPrice', type: 'number' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'subtotal', type: 'number' },
        { name: 'shipping', type: 'number' },
        { name: 'tax', type: 'number' },
        { name: 'total', type: 'number' },
      ],
    },
    { name: 'fulfillment', type: 'select', options: [{ label: 'Ship', value: 'ship' }, { label: 'Local pickup', value: 'pickup' }] },
    { name: 'shippingAddress', type: 'textarea' },
    { name: 'trackingNumber', type: 'text' },
    { name: 'quote', type: 'relationship', relationTo: 'quote-requests', admin: { description: 'Set when this order paid a custom quote.' } },
    { name: 'notes', type: 'textarea', admin: { description: 'Private notes' } },
    { name: 'stripeSessionId', type: 'text', unique: true, admin: { readOnly: true, position: 'sidebar' } },
    { name: 'stripePaymentIntent', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
  ],
}
