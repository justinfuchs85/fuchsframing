'use client'
import { useAllFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { calc, floatFromQuote, matFromQuote, matLabel } from '../../lib/cutlist'
import { parseSize, priceFrame, toRates, WOOD_LABELS, type Rates, type WoodKey } from '../../lib/pricing'

const money = (v: number, cents = false) => `${v < 0 ? '−' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`

/**
 * A small pricing check inside a quote or a product. Reads that document's size, wood and price,
 * prices it with your Pricing settings, and links to the full calculator.
 */
export function PriceCheck() {
  const [fields] = useAllFormFields()
  const v = (p: string) => (fields as any)?.[p]?.value
  const [rates, setRates] = useState<Rates | null>(null)
  useEffect(() => {
    fetch('/api/globals/pricing?depth=0', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setRates(toRates(d || {})))
      .catch(() => setRates(toRates({})))
  }, [])

  const isQuote = 'quotedPrice' in (fields || {})
  const size = parseSize(isQuote ? v('finalSize') || v('artworkSize') : v('size'))
  const woodRaw = isQuote ? v('quotedWood') || v('woodPreference') : v('wood')
  const wood: WoodKey | null = woodRaw && woodRaw in WOOD_LABELS ? woodRaw : null
  const price = +(isQuote ? v('quotedPrice') : v('price')) || 0
  const ship = isQuote ? !v('pickup') : false
  const face = +v('faceWidth') || 1.5
  const batch = isQuote ? 1 : 3
  const flt = isQuote ? floatFromQuote({ frameType: v('frameType'), canvasDepth: v('canvasDepth') }) : null
  const { mat, fit } = isQuote ? matFromQuote({ matBorder: v('matBorder'), matFrameSize: v('matFrameSize'), matWeight: v('matWeight'), frameSize: v('frameSize') }) : { mat: 0, fit: null }

  const box: React.CSSProperties = { margin: '8px 0 20px', padding: '14px 16px', borderRadius: 10, border: '1px solid var(--theme-elevation-150)', background: 'var(--theme-elevation-50)', fontSize: 14, lineHeight: 1.5 }
  if (!rates) return <div style={box}>Loading your pricing…</div>
  if (!size || !wood)
    return (
      <div style={box}>
        <b>Price check</b>
        <div style={{ color: 'var(--theme-elevation-600)' }}>Add a size (like 16x20) and a wood to see a suggested price.</div>
      </div>
    )

  const r = priceFrame({ w: size[0], h: size[1], face, mat, fit, float: flt, wood, ship, batch }, rates)
  const g = calc(size[0], size[1], face, mat, wood, fit, flt)
  const matText = g.float ? 'canvas float' : g.borders ? (g.custom ? `mat to fit ${g.fits[0]} × ${g.fits[1]}` : `${mat} in mat`) : g.custom ? 'cropped to fit' : 'no mat'
  const fees = price ? price * (rates.stripePct / 100) + rates.stripeFixed : 0
  const yourPerHour = price ? (price - fees - r.materials) / r.hours : 0
  const q = new URLSearchParams({
    w: String(size[0]),
    h: String(size[1]),
    wood,
    face: String(face),
    ...(g.float ? { type: 'float', depth: String(g.float.measured ? g.float.depth : '') } : fit ? { mat: 'custom', fw: String(fit.size[0]), fh: String(fit.size[1]), wt: String(fit.weight || 0) } : { mat: String(mat) }),
    ship: ship ? '1' : '0',
  })
  const under = price > 0 && price < r.price

  return (
    <div style={box}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <b>
          Suggested {money(r.price)}
          <span style={{ fontWeight: 400, color: 'var(--theme-elevation-600)' }}>
            {' '}for {size[0]} × {size[1]} {WOOD_LABELS[wood].toLowerCase()}, {matText}{isQuote ? (ship ? ', shipped' : ', pickup') : ', batch of 3'}
          </span>
        </b>
        <a href={`/admin/globals/pricing?${q}`} target="_blank" rel="noreferrer">Open in calculator</a>
      </div>
      <div style={{ color: 'var(--theme-elevation-700)' }}>
        Materials {money(r.materials, true)}, about {r.hours.toFixed(1)} hrs of your time. Market for this size: {money(r.market.low)}–{money(r.market.high)}.
      </div>
      {g.custom && g.borders ? <div style={{ color: 'var(--theme-elevation-700)' }}>Mat: {matLabel(g)}</div> : null}
      {g.problem ? <div style={{ marginTop: 6, padding: '6px 10px', border: '1.5px solid #E8724A', borderRadius: 8 }}><b>Check first.</b> {g.problem.text}</div> : null}
      {price ? (
        <div style={{ marginTop: 6, color: under ? '#a35c00' : '#2e7d32' }}>
          At {money(price)} you make {money(yourPerHour, true)}/hr after materials and fees
          {under ? `, under your ${money(rates.hourlyRate)}/hr target.` : '.'}
        </div>
      ) : null}
    </div>
  )
}
