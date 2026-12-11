'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useCart, type CartItem } from './Cart'

export function AddToCart({ item, maxQty, disabled, label = 'Add to cart' }: { item: Omit<CartItem, 'qty'>; maxQty?: number; disabled?: boolean; label?: string }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  return (
    <div className="atc">
      <button
        className="btn btn-block"
        disabled={disabled}
        onClick={() => {
          add({ ...item, maxQty }, 1)
          setAdded(true)
        }}
      >
        {disabled ? 'Sold out' : label}
      </button>
      {added ? (
        <p className="atc-note" role="status">
          Added. <Link href="/cart" className="text-link">View cart</Link>
        </p>
      ) : null}
    </div>
  )
}
