import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // www redirects to the bare domain, but accept actions from either just in case.
    serverActions: { allowedOrigins: ['fuchsframing.com', 'www.fuchsframing.com'] },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'http', hostname: 'localhost' },
    ],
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
