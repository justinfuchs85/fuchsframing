'use client'
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type CartItem = { id: string | number; slug: string; title: string; price: number; wood: string; qty: number; image?: string; maxQty?: number }

type CartCtx = {
  items: CartItem[]
  count: number
  subtotal: number
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  setQty: (id: CartItem['id'], qty: number) => void
  remove: (id: CartItem['id']) => void
  clear: () => void
  ready: boolean
}

const Ctx = createContext<CartCtx | null>(null)
const KEY = 'ff-cart-v1'

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items))
    } catch {}
  }, [items, ready])

  const add = useCallback<CartCtx['add']>((item, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === item.id)
      const cap = (n: number) => (item.maxQty ? Math.min(n, item.maxQty) : n)
      if (found) return prev.map((i) => (i.id === item.id ? { ...i, ...item, qty: cap(i.qty + qty) } : i))
      return [...prev, { ...item, qty: cap(qty) }]
    })
  }, [])
  const setQty = useCallback<CartCtx['setQty']>((id, qty) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.maxQty ? Math.min(qty, i.maxQty) : qty) } : i)))
  }, [])
  const remove = useCallback<CartCtx['remove']>((id) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      add, setQty, remove, clear,
    }),
    [items, ready, add, setQty, remove, clear],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart outside CartProvider')
  return c
}
