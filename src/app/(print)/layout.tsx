import type { Metadata } from 'next'
import React from 'react'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/figtree'
import '@fontsource-variable/jetbrains-mono'
import '../(frontend)/styles.css'
import './print.css'

export const metadata: Metadata = { title: 'Work order · Fuchs Framing', robots: { index: false, follow: false } }

export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="wo-body">{children}</body>
    </html>
  )
}
