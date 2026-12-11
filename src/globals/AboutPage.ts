import type { GlobalConfig } from 'payload'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About page',
  admin: { group: 'Site' },
  access: { read: () => true },
  fields: [
    { name: 'headline', type: 'text', defaultValue: 'A one-person shop in Grand Rapids.' },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText' },
  ],
}
