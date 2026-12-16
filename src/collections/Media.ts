import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Admin' },
  access: { read: () => true },
  upload: {
    // No SVG: it can carry scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/heic', 'image/heif'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'card', width: 900 },
      { name: 'large', width: 1800 },
    ],
    focalPoint: true,
  },
  fields: [
    { name: 'alt', type: 'text', required: true, admin: { description: 'Describe the photo, e.g. "Walnut frame on a gallery wall"' } },
  ],
}
