'use client'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useCart } from '../components/Cart'
import { FrameArt } from '../components/FrameArt'
import { money } from '@/lib/format'
import { startCheckout } from '../actions'

export function CartView() {
  const { items, subtotal, setQty, remove, ready } = useCart()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)

  if (!ready) return <p className="muted">Loading…</p>
  if (!items.length)
    return (
      <div className="empty">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="btn">Browse the shop</Link>
      </div>
    )

  const checkout = () =>
    start(async () => {
      setError(null)
      const res = await startCheckout(items.map((i) => ({ id: i.id, qty: i.qty })))
      if (res.url) window.location.href = res.url
      else setError(res.error || 'Something went wrong.')
    })

  return (
    <div className="cart">
      <ul className="cart-lines">
        {items.map((i) => (
          <li key={i.id} className="cart-line">
            <Link href={`/shop/${i.slug}`} className="cart-thumb">
              <FrameArt wood={i.wood} src={i.image} alt={i.title} thickness="thin" />
            </Link>
            <div className="cart-line-info">
              <Link href={`/shop/${i.slug}`}><strong>{i.title}</strong></Link>
              <span className="muted">{money(i.price)} each</span>
              <button className="link-btn" onClick={() => remove(i.id)}>Remove</button>
            </div>
            <div className="qty">
              <button aria-label="Fewer" onClick={() => (i.qty > 1 ? setQty(i.id, i.qty - 1) : remove(i.id))}>−</button>
              <span aria-live="polite">{i.qty}</span>
              <button aria-label="More" disabled={!!i.maxQty && i.qty >= i.maxQty} onClick={() => setQty(i.id, i.qty + 1)}>+</button>
            </div>
            <span className="cart-line-total">{money(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <div className="row"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
        <p className="small muted">Shipping or free local pickup, and any sales tax, are chosen at checkout.</p>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <button className="btn btn-block" onClick={checkout} disabled={pending}>
          {pending ? 'Opening secure checkout…' : 'Check out'}
        </button>
        <p className="small muted center">Payments are handled by Stripe. <Link href="/shipping-returns">Shipping &amp; returns</Link></p>
      </div>
    </div>
  )
}
