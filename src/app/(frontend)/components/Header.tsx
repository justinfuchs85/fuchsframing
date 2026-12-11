'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useCart } from './Cart'

const nav = [
  { href: '/shop', label: 'Shop' },
  { href: '/custom-framing', label: 'Custom framing' },
  { href: '/about', label: 'About' },
]

export function Header() {
  const { count, ready } = useCart()
  const path = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [photoHero, setPhotoHero] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setOpen(false)
    setPhotoHero(Boolean(document.querySelector('.hero.has-photo')))
  }, [path])

  const overHero = path === '/' && !scrolled
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${overHero ? ' over-hero' : ''}${photoHero ? ' has-photo-hero' : ''}${open ? ' is-open' : ''}`}>
      <div className="wrap header-inner">
        <Link href="/" className="wordmark" aria-label="Fuchs Framing home">
          Fuchs <span>Framing</span>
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
            Cart{ready && count > 0 ? <span className="cart-count">{count}</span> : null}
          </Link>
          <button className="menu-btn" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
