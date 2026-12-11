import type { Metadata } from 'next'
import { CartView } from './CartView'

export const metadata: Metadata = { title: 'Cart', robots: { index: false } }

export default function CartPage() {
  return (
    <div className="page-top">
      <div className="wrap narrow">
        <h1>Your cart</h1>
        <CartView />
      </div>
    </div>
  )
}
