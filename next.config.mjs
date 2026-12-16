import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // www redirects to the bare domain, but accept actions from either just in case.
    serverActions: {
      allowedOrigins: ['fuchsframing.com', 'www.fuchsframing.com'],
      // Quote photos are shrunk in the browser; Vercel caps request bodies at 4.5 MB anyway.
      bodySizeLimit: '4.5mb',
    },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
  // Keep old Squarespace URLs (and their search rankings) working.
  async redirects() {
    return [
      { source: '/shop/p/:slug', destination: '/shop/:slug', permanent: true },
      { source: '/custom-framing-grand-rapids', destination: '/custom-framing', permanent: true },
      { source: '/shop/:slug/p/:product', destination: '/shop/:product', permanent: true },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
