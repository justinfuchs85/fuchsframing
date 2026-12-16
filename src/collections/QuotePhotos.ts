import type { CollectionConfig } from 'payload'

/**
 * Photos customers attach to custom-quote requests. Kept apart from Media on
 * purpose: these live in a private bucket and are only served through Payload
 * to a logged-in admin, never from a public URL.
 */
export const QuotePhotos: CollectionConfig = {
  slug: 'quote-photos',
  labels: { singular: 'Quote photo', plural: 'Quote photos' },
  admin: { group: 'Admin', hidden: ({ user }) => !user },
  access: {
    // Created only by the quote form's server action (local API).
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
    imageSizes: [{ name: 'thumb', width: 480 }],
    adminThumbnail: 'thumb',
  },
  fields: [{ name: 'alt', type: 'text' }],
}
