import type { Metadata } from 'next'
import React from 'react'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/figtree'
import '@fontsource-variable/jetbrains-mono'
import './styles.css'
import { payloadClient } from '@/lib/payload'
import { CartProvider } from './components/Cart'
import { Header } from './components/Header'
import { Footer } from './components/Footer'

const url = process.env.NEXT_PUBLIC_SERVER_URL || 'https://fuchsframing.com'

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: 'Fuchs Framing · Handmade hardwood picture frames, Grand Rapids', template: '%s · Fuchs Framing' },
  description:
    'Handmade picture frames in walnut, cherry, oak and maple, plus custom framing for prints, canvas and keepsakes. Made one at a time in Grand Rapids, Michigan.',
  openGraph: { siteName: 'Fuchs Framing', type: 'website' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const payload = await payloadClient()
  const settings = await payload.findGlobal({ slug: 'settings' }).catch(() => null)

  return (
    <html lang="en">
      <body>
        <CartProvider>
          {settings?.announcement ? <div className="announce">{settings.announcement}</div> : null}
          <Header />
          <main>{children}</main>
          <Footer email={settings?.contactEmail} instagram={settings?.instagram} />
        </CartProvider>
      </body>
    </html>
  )
}
