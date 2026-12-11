/**
 * Seeds the products that were on the Squarespace shop (Dec 2026) plus an admin user.
 * Run once against an empty database:  pnpm seed
 * Photos are not copied: upload them in the admin under Media, then attach to each product.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const products = [
  {
    title: 'Rustic 11x14 Walnut Picture Frame',
    slug: 'rustic-11x14-walnut-picture-frame',
    price: 35, compareAtPrice: 85, wood: 'walnut', collection: 'irregular', size: '11x14',
    availability: 'in-stock', stock: 0, featured: false, sortOrder: 50,
    summary: 'Local walnut with the character left in: knots, color swings and a few honest saw marks.',
  },
  {
    title: 'Handmade 8x10 Cherry Picture Frame',
    slug: 'handmade-8x10-cherry-picture-frame',
    price: 55, wood: 'cherry', collection: 'picture', size: '8x10',
    availability: 'in-stock', stock: 1, featured: true, sortOrder: 10,
    summary: 'Solid cherry that darkens to a deep red-brown over the first year on your wall.',
  },
  {
    title: 'Handmade 12" Walnut Album Frame',
    slug: 'handmade-12-walnut-album-frame',
    price: 75, wood: 'walnut', collection: 'album', size: '12.375x12.375',
    availability: 'made-to-order', leadTime: 'Ships in about 2 weeks', featured: true, sortOrder: 20,
    summary: 'Sized for a 12-inch record sleeve. Swap albums in and out from the back.',
  },
  {
    title: 'Custom 11x14 Hardwood Frame',
    slug: '11-x-14-hand-made-wood-frame',
    price: 75, priceIsFrom: true, wood: 'oak', collection: 'picture', size: '11x14',
    availability: 'made-to-order', leadTime: 'Ships in 2–3 weeks', featured: true, sortOrder: 30,
    summary: 'An 11x14 built to order in the wood you choose.',
  },
  {
    title: 'Solid Wood Canvas Float Frame',
    slug: 'wood-canvas-float-frame',
    price: 250, priceIsFrom: true, wood: 'walnut', collection: 'float', size: 'Custom',
    availability: 'quote', featured: true, sortOrder: 40,
    summary: 'A floating frame for stretched canvas, leaving a shadow gap around the edges. Built to your canvas size.',
  },
] as const

async function run() {
  const payload = await getPayload({ config })

  const users = await payload.count({ collection: 'users' })
  if (users.totalDocs === 0 && process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    await payload.create({
      collection: 'users',
      data: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, name: 'Admin' },
    })
    payload.logger.info('Created admin user')
  }

  for (const p of products) {
    const existing = await payload.find({ collection: 'products', where: { slug: { equals: p.slug } }, limit: 1 })
    if (existing.docs.length) continue
    await payload.create({ collection: 'products', data: { ...p, published: true } as any })
    payload.logger.info(`Created ${p.title}`)
  }

  await payload.updateGlobal({
    slug: 'settings',
    data: { shippingRate: 15, localPickup: true },
  })

  payload.logger.info('Seed done')
  process.exit(0)
}

try {
  await run()
} catch (e) {
  console.error(e)
  process.exit(1)
}
