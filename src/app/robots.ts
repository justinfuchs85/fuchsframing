import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'https://fuchsframing.com'
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/cart', '/thanks', '/api'] }], sitemap: `${base}/sitemap.xml` }
}
