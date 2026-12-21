import type { CollectionConfig, FieldAccess } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import { FRAME_TYPES } from '../lib/quoteSummary'
import { specsFromProduct, specsFromQuote } from '../lib/frames'
import { WOODS } from './Products'

const adminOnly: FieldAccess = ({ req }) => Boolean(req.user)

/**
 * One record per finished frame. Each gets a permanent page at /f/0142, which is what the
 * NFC tag on the back opens. The page is public, so nothing about the buyer belongs in a
 * public field; the links to orders and quotes are readable by admins only.
 */
export const Frames: CollectionConfig = {
  slug: 'frames',
  labels: { singular: 'Frame record', plural: 'Frame records' },
  admin: {
    useAsTitle: 'frameNumber',
    defaultColumns: ['frameNumber', 'wood', 'frameType', 'dateMade', 'tagWritten', 'published'],
    group: 'Shop',
    description: 'One record per finished frame, with its own page for the tag on the back. Pick a quote or product and save, and the specs fill themselves in.',
  },
  access: {
    read: ({ req }) => (req.user ? true : { published: { equals: true } }),
    // A locked tag can never be rewritten, so deleting its record would leave a dead link on
    // someone's wall. Untick "Tag written" first if you really mean it.
    delete: ({ req }) => (req.user ? { tagWritten: { equals: false } } : false),
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create') {
          // From a sequence, so a number is never reused, even after a delete: an old tag
          // must never open somebody else's frame. Also covers the Duplicate button.
          const db = (req.payload.db as any).drizzle
          if (process.env.NODE_ENV !== 'production') await db.execute(sql`create sequence if not exists "fuchsframing"."frame_number_seq"`)
          const seq = await db.execute(sql`select nextval('fuchsframing.frame_number_seq') as n`)
          data.frameNumber = Number(seq.rows[0].n)
          data.tagWritten = false
        } else {
          data.frameNumber = originalDoc?.frameNumber
        }

        // Fill blanks when a quote or product is first linked. Never overwrites what you typed.
        const id = (v: any) => (v && typeof v === 'object' ? v.id : v) ?? null
        const linked = (k: 'quote' | 'product') => id(data[k]) && id(data[k]) !== id(originalDoc?.[k])
        const fill = (specs: Record<string, unknown>) => {
          for (const [k, v] of Object.entries(specs)) if (v != null && (data[k] ?? null) === null) data[k] = v
        }
        if (linked('quote')) {
          const q = await req.payload.findByID({ collection: 'quote-requests', id: id(data.quote), depth: 0, req }).catch(() => null)
          if (q) fill(specsFromQuote(q))
        }
        if (linked('product')) {
          const p = await req.payload.findByID({ collection: 'products', id: id(data.product), depth: 0, req }).catch(() => null)
          if (p) fill(specsFromProduct(p))
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'tagLink', type: 'ui', admin: { components: { Field: '/components/admin/FrameTag#FrameTag' } } },
    {
      type: 'row',
      fields: [
        {
          name: 'quote',
          type: 'relationship',
          relationTo: 'quote-requests',
          access: { read: adminOnly },
          admin: { description: 'Custom job? Pick it and the blanks below fill in when you save.' },
        },
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          access: { read: adminOnly },
          admin: { description: 'Or the shop listing it was sold as. Same deal.' },
        },
      ],
    },
    {
      name: 'photos',
      type: 'array',
      maxRows: 6,
      labels: { singular: 'Photo', plural: 'Photos' },
      admin: { description: 'One good photo of this actual frame is plenty. The first one leads.' },
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
    {
      type: 'row',
      fields: [
        { name: 'wood', type: 'select', options: WOODS },
        { name: 'splineWood', label: 'Spline wood', type: 'select', options: WOODS },
        { name: 'frameType', label: 'Type', type: 'select', options: FRAME_TYPES },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'openingWidth', label: 'Holds, width (in)', type: 'number', min: 0, admin: { step: 0.125, description: 'What fits in the frame: the art, or the mat around it. For a float, the canvas.' } },
        { name: 'openingHeight', label: 'Holds, height (in)', type: 'number', min: 0, admin: { step: 0.125 } },
        { name: 'canvasDepth', label: 'Canvas depth (in)', type: 'number', min: 0, admin: { step: 0.125, condition: (d) => d?.frameType === 'float' } },
      ],
    },
    {
      type: 'row',
      admin: { condition: (d) => d?.frameType !== 'float' },
      fields: [
        { name: 'artWidth', label: 'Art width, if matted (in)', type: 'number', min: 0, admin: { step: 0.125, description: 'Leave blank if there is no mat' } },
        { name: 'artHeight', label: 'Art height, if matted (in)', type: 'number', min: 0, admin: { step: 0.125 } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'outsideWidth', label: 'Outside width (in)', type: 'number', min: 0, admin: { step: 0.125, description: 'From a quote this is worked out, not measured' } },
        { name: 'outsideHeight', label: 'Outside height (in)', type: 'number', min: 0, admin: { step: 0.125 } },
        { name: 'faceWidth', label: 'Face width (in)', type: 'number', min: 0, admin: { step: 0.125 } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'finish', type: 'text', defaultValue: 'Hand-rubbed oil' },
        {
          name: 'dateMade',
          type: 'date',
          // Noon UTC, like Payload's own day-only dates, so it lands on the right day in Michigan.
          defaultValue: () => `${new Date().toLocaleDateString('en-CA', { timeZone: 'America/Detroit' })}T12:00:00.000Z`,
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'MMM d, yyyy' } },
        },
      ],
    },
    {
      name: 'story',
      label: 'About this one',
      type: 'textarea',
      admin: { description: 'Optional. A knot you kept, where the board came from. This page is public, so leave out the buyer’s name and address.' },
    },
    {
      name: 'privateNotes',
      type: 'textarea',
      access: { read: adminOnly },
      admin: { description: 'Only you see this' },
    },
    { name: 'frameNumber', type: 'number', unique: true, index: true, admin: { readOnly: true, position: 'sidebar', description: 'Assigned on the first save. Never reused.' } },
    { name: 'published', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Off means the tag opens a "not found" page' } },
    { name: 'tagWritten', label: 'Tag written and locked', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Tick after you test the tag. Protects this record from being deleted.' } },
    {
      name: 'order',
      type: 'relationship',
      relationTo: 'orders',
      access: { read: adminOnly },
      admin: { position: 'sidebar', description: 'Who has it. Never shown on the page.' },
    },
  ],
}
