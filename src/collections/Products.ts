import type { CollectionConfig } from 'payload'

export const WOODS = [
  { label: 'Walnut', value: 'walnut' },
  { label: 'Cherry', value: 'cherry' },
  { label: 'Red Oak', value: 'oak' },
  { label: 'Maple', value: 'maple' },
  { label: 'Mixed / other', value: 'other' },
]

export const COLLECTIONS = [
  { label: 'Picture frames', value: 'picture' },
  { label: 'Canvas float frames', value: 'float' },
  { label: 'Album frames', value: 'album' },
  { label: 'Irregular collection', value: 'irregular' },
]

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/['"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'wood', 'price', 'availability', 'stock', 'published'],
    group: 'Shop',
  },
  access: {
    read: ({ req }) => (req.user ? true : { published: { equals: true } }),
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          unique: true,
          index: true,
          admin: { description: 'URL piece. Filled from the title if left blank.' },
          hooks: {
            beforeValidate: [({ value, data }) => value || (data?.title ? slugify(data.title) : value)],
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'price', type: 'number', required: true, min: 0, admin: { description: 'USD. For "from" pricing, enter the starting price.' } },
        { name: 'compareAtPrice', type: 'number', min: 0, admin: { description: 'Optional original price, shown struck through.' } },
        { name: 'priceIsFrom', type: 'checkbox', label: 'Show as "from" price', defaultValue: false },
      ],
    },
    { name: 'priceCheck', type: 'ui', admin: { components: { Field: '/components/admin/PriceCheck#PriceCheck' } } },
    {
      type: 'row',
      fields: [
        { name: 'wood', type: 'select', options: WOODS, required: true },
        { name: 'collection', type: 'select', options: COLLECTIONS, defaultValue: 'picture', required: true },
        { name: 'size', type: 'text', admin: { description: 'Opening size, e.g. 8x10' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'outsideWidth', type: 'number', min: 0, label: 'Outside width (in)', admin: { step: 0.125, description: 'Shown on the photo’s dimension lines' } },
        { name: 'outsideHeight', type: 'number', min: 0, label: 'Outside height (in)', admin: { step: 0.125 } },
        { name: 'faceWidth', type: 'number', min: 0, label: 'Face width (in)', admin: { step: 0.125, description: 'Width of the wood you see from the front' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'availability',
          type: 'select',
          defaultValue: 'in-stock',
          options: [
            { label: 'In stock, ships now', value: 'in-stock' },
            { label: 'Made to order', value: 'made-to-order' },
            { label: 'Quote only (send to custom form)', value: 'quote' },
          ],
        },
        {
          name: 'stock',
          type: 'number',
          defaultValue: 1,
          min: 0,
          admin: {
            condition: (data) => data?.availability === 'in-stock',
            description: 'Goes down automatically when someone buys one.',
          },
        },
        { name: 'leadTime', type: 'text', admin: { condition: (d) => d?.availability === 'made-to-order', description: 'e.g. "Ships in 2–3 weeks"' } },
      ],
    },
    { name: 'summary', type: 'textarea', admin: { description: 'One or two sentences for the shop card.' } },
    { name: 'description', type: 'richText' },
    {
      name: 'images',
      type: 'array',
      minRows: 0,
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
    {
      type: 'collapsible',
      label: 'Details & shipping',
      fields: [
        { name: 'details', type: 'array', fields: [{ name: 'label', type: 'text' }, { name: 'value', type: 'text' }], admin: { description: 'e.g. Moulding width: 1.5 in, Glazing: Acrylic' } },
        { name: 'weightLbs', type: 'number', label: 'Shipping weight (lbs)' },
      ],
    },
    { name: 'published', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Show on the homepage' } },
    { name: 'sortOrder', type: 'number', defaultValue: 100, admin: { position: 'sidebar', description: 'Lower shows first' } },
  ],
}
