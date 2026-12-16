'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useCart } from './Cart'
import { Mark } from './Drawing'

const nav = [
  { href: '/shop', label: 'Shop' },
  { href: '/custom-framing', label: 'Custom framing' },
  { href: '/about', label: 'About' },
]

export function Header() {
  const { count, ready } = useCart()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])

  return (
    <header className={`site-header${open ? ' is-open' : ''}`}>
      <div className="wrap header-inner">
        <Link href="/" className="wordmark" aria-label="Fuchs Framing home">
          <Mark size={28} />
          <span>Fuchs Framing</span>
        </Link>
        <nav className="main-nav" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={path.startsWith(n.href) ? 'active' : ''}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link href="/cart" className="cart-link">
            Cart{ready && count > 0 ? <span className="cart-count">{String(count).padStart(2, '0')}</span> : null}
          </Link>
          <button className="menu-btn" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
