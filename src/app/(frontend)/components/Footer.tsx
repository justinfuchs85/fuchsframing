import Link from 'next/link'

export function Footer({ email, instagram }: { email?: string | null; instagram?: string | null }) {
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-mark">Fuchs Framing</p>
          <p className="muted">Handmade hardwood frames.<br />Grand Rapids, Michigan.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/shop">Shop</Link>
          <Link href="/custom-framing">Custom framing</Link>
          <Link href="/about">About</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/shipping-returns">Shipping &amp; returns</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <div>
          {email ? <a href={`mailto:${email}`}>{email}</a> : null}
          {instagram ? <a href={instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
          <p className="muted small">Local pickup available in Grand Rapids.</p>
        </div>
      </div>
      <div className="wrap footer-base muted small">© {year} Fuchs Framing</div>
    </footer>
  )
}
