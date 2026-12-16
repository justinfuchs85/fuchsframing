import type { MetadataRoute } from 'next'
import { payloadClient } from '@/lib/payload'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'https://fuchsframing.com'
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'products', limit: 500, depth: 0 })
  return [
    { url: base, priority: 1 },
    { url: `${base}/shop`, priority: 0.9 },
    { url: `${base}/custom-framing`, priority: 0.9 },
    { url: `${base}/about`, priority: 0.5 },
    { url: `${base}/shipping-returns`, priority: 0.3 },
    { url: `${base}/privacy`, priority: 0.2 },
    ...docs.map((p) => ({ url: `${base}/shop/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ]
}
