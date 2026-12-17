'use client'
import { useAllFormFields } from '@payloadcms/ui'
import { useEffect, useMemo, useState } from 'react'
import { calc, matLabel } from '../../lib/cutlist'
import { parseSize, priceFrame, STANDARD_SIZES, toRates, WOOD_LABELS, type PriceResult, type WoodKey } from '../../lib/pricing'

const money = (v: number, cents = true) => `${v < 0 ? '−' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`
const WOODS = Object.keys(WOOD_LABELS) as WoodKey[]

/** Turn Payload's flat form state ("lumber.walnut": {value}) into a plain object. */
function formToRaw(fields: Record<string, { value?: unknown }>) {
  const raw: any = { lumber: {} }
  for (const [path, f] of Object.entries(fields || {})) {
    if (path === 'lumber' || path.includes('_index-')) continue // the group itself and layout rows hold no values
    if (path.startsWith('lumber.')) raw.lumber[path.slice(7)] = f?.value
    else raw[path] = f?.value
  }
  return raw
}

export const marketTone = (p: PriceResult['market']['position']) =>
  p === 'within' ? { bg: 'rgba(46, 125, 50, 0.12)', fg: '#2e7d32', text: 'in the market range' } : p === 'above' ? { bg: 'rgba(198, 120, 0, 0.14)', fg: '#a35c00', text: 'above the market range' } : { bg: 'rgba(25, 118, 210, 0.12)', fg: '#1565c0', text: 'below the market range' }

export function PricingCalculator() {
  const [fields] = useAllFormFields()
  const rates = useMemo(() => toRates(formToRaw(fields as any)), [fields])

  const [w, setW] = useState('11')
  const [h, setH] = useState('14')
  const [face, setFace] = useState(1.5)
  const [mat, setMat] = useState(0) // -1 = custom, sized to a frame
  const [fw, setFw] = useState('')
  const [fh, setFh] = useState('')
  const [wt, setWt] = useState(0)
  const [type, setType] = useState<'picture' | 'float'>('picture')
  const [depth, setDepth] = useState('')
  const [wood, setWood] = useState<WoodKey>('walnut')
  const [ship, setShip] = useState(false)
  const [batch, setBatch] = useState(1)

  // prefill from a quote: /admin/globals/pricing?w=16&h=20&wood=cherry&mat=2&ship=1
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.get('w')) setW(q.get('w')!)
    if (q.get('h')) setH(q.get('h')!)
    if (q.get('face')) setFace(+q.get('face')! || 1.5)
    if (q.get('type') === 'float') {
      setType('float')
      setDepth(q.get('depth') || '')
    }
    if (q.get('mat') === 'custom') {
      setMat(-1)
      setFw(q.get('fw') || '')
      setFh(q.get('fh') || '')
      setWt(+(q.get('wt') || 0) || 0)
    } else if (q.get('mat')) setMat(+q.get('mat')! || 0)
    if (q.get('wood') && WOODS.includes(q.get('wood') as WoodKey)) setWood(q.get('wood') as WoodKey)
    if (q.get('ship')) setShip(q.get('ship') === '1')
  }, [])

  const W = parseFloat(w)
  const H = parseFloat(h)
  const valid = W > 0 && H > 0 && W <= 60 && H <= 60
  const FW = parseFloat(fw)
  const FH = parseFloat(fh)
  const fit = mat === -1 && FW > 0 && FH > 0 ? { size: [FW, FH] as [number, number], weight: wt } : null
  const flt = type === 'float' ? { depth: parseFloat(depth) || null } : null
  const r = valid ? priceFrame({ w: W, h: H, face, mat: mat > 0 ? mat : 0, fit, float: flt, wood, ship, batch }, rates) : null
  const g = valid ? calc(W, H, face, mat > 0 ? mat : 0, wood, fit, flt) : null

  const [products, setProducts] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/products?limit=200&depth=0&sort=sortOrder', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { docs: [] }))
      .then((d) => setProducts(d.docs || []))
      .catch(() => setProducts([]))
  }, [])

  const tone = r ? marketTone(r.market.position) : null

  return (
    <div className="ff-price">
      <style>{CSS}</style>
      <div className="ff-price-inputs">
        <label>
          Frame
          <select value={type} onChange={(e) => setType(e.target.value as 'picture' | 'float')}>
            <option value="picture">Picture frame</option>
            <option value="float">Canvas float</option>
          </select>
        </label>
        <label>Art width (in)<input value={w} inputMode="decimal" onChange={(e) => setW(e.target.value)} /></label>
        <label>Art height (in)<input value={h} inputMode="decimal" onChange={(e) => setH(e.target.value)} /></label>
        <label>
          Wood
          <select value={wood} onChange={(e) => setWood(e.target.value as WoodKey)}>
            {WOODS.map((k) => <option key={k} value={k}>{WOOD_LABELS[k]}</option>)}
          </select>
        </label>
        {type === 'float' ? (
          <label>Canvas depth (in)<input value={depth} inputMode="decimal" placeholder="1.5" onChange={(e) => setDepth(e.target.value)} /></label>
        ) : (
          <>
        <label>
          Face width
          <select value={face} onChange={(e) => setFace(+e.target.value)}>
            {[1, 1.5, 2].map((f) => <option key={f} value={f}>{f} in</option>)}
          </select>
        </label>
        <label>
          Mat
          <select value={mat} onChange={(e) => setMat(+e.target.value)}>
            <option value={0}>None</option>
            <option value={2}>2 in border</option>
            <option value={3}>3 in border</option>
            <option value={-1}>Custom, fit a frame size</option>
          </select>
        </label>
        {mat === -1 ? (
          <>
            <label>Frame width (in)<input value={fw} inputMode="decimal" placeholder="16" onChange={(e) => setFw(e.target.value)} /></label>
            <label>Frame height (in)<input value={fh} inputMode="decimal" placeholder="20" onChange={(e) => setFh(e.target.value)} /></label>
            <label>
              Bottom weighting
              <select value={wt} onChange={(e) => setWt(+e.target.value)}>
                <option value={0}>Even</option>
                <option value={0.25}>¼ in heavier</option>
                <option value={0.5}>½ in heavier</option>
                <option value={1}>1 in heavier</option>
              </select>
            </label>
          </>
        ) : null}
          </>
        )}
        <label>
          Delivery
          <select value={ship ? '1' : '0'} onChange={(e) => setShip(e.target.value === '1')}>
            <option value="0">Pickup</option>
            <option value="1">Ship</option>
          </select>
        </label>
        <label>
          Made in a batch of
          <input type="number" min={1} max={20} value={batch} onChange={(e) => setBatch(Math.max(1, +e.target.value || 1))} />
        </label>
      </div>

      {r && tone ? (
        <div className="ff-price-result">
          <div className="ff-price-head">
            <div>
              <div className="ff-muted">Suggested price</div>
              <div className="ff-big">{money(r.price, false)}</div>
              <div className="ff-muted">
                {W} × {H} art, {r.outside[0].toFixed(2).replace(/\.?0+$/, '')} × {r.outside[1].toFixed(2).replace(/\.?0+$/, '')} in outside
              </div>
            </div>
            <div className="ff-chips">
              <span className="ff-chip"><b>{money(r.perHour)}</b>/hr for {r.hours.toFixed(1)} hrs</span>
              <span className="ff-chip">Profit after your pay <b>{money(r.profit)}</b></span>
              <span className="ff-chip" style={{ background: tone.bg, color: tone.fg }}>
                {tone.text}: {money(r.market.low, false)}–{money(r.market.high, false)}
              </span>
            </div>
          </div>
          <p style={{ margin: '0 0 14px' }}>
            <a
              className="ff-print"
              target="_blank"
              rel="noreferrer"
              href={`/work-order?${new URLSearchParams({ w: String(W), h: String(H), wood, face: String(face), ...(type === 'float' ? { type: 'float', depth } : fit ? { mat: 'custom', fw: String(FW), fh: String(FH), wt: String(wt) } : { mat: String(Math.max(0, mat)) }), ship: ship ? '1' : '0', batch: String(batch) })}`}
            >
              Print a work order for this frame
            </a>
          </p>
          <table className="ff-table">
            <tbody>
              {r.lines.map((l) => (
                <tr key={l.label}><td>{l.label}{l.note ? <span className="ff-muted"> · {l.note}</span> : null}</td><td>{money(l.amount)}</td></tr>
              ))}
              <tr className="ff-sub"><td>Materials</td><td>{money(r.materials)}</td></tr>
              <tr><td>Your time, {r.hours.toFixed(2)} hrs at {money(rates.hourlyRate, false)}/hr{batch > 1 ? <span className="ff-muted"> · setup shared by {batch}</span> : null}</td><td>{money(r.labor)}</td></tr>
              <tr><td>Profit</td><td>{money(r.profit)}</td></tr>
              <tr><td>Stripe fees</td><td>{money(r.fees)}</td></tr>
              <tr className="ff-sub"><td>Price (rounded up to ${rates.roundTo})</td><td>{money(r.price)}</td></tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ff-muted">Enter an art size between 1 and 60 inches.</p>
      )}

      <h4 className="ff-h">Standard sizes</h4>
      <p className="ff-muted">
        {g?.float ? `canvas float, ${g.float.measured ? `${g.float.depth} in deep` : 'depth not set'}` : <>{face} in face, {g ? matLabel(g).toLowerCase() : 'no mat'}</>}, {ship ? 'shipped' : 'pickup'}, batch of {batch}. Color shows where each lands against the market.
      </p>
          {g?.problem ? <p className="ff-flag"><b>Check first.</b> {g.problem.text}</p> : null}
      <table className="ff-table ff-grid">
        <thead>
          <tr><th>Art size</th>{WOODS.map((k) => <th key={k}>{WOOD_LABELS[k]}</th>)}</tr>
        </thead>
        <tbody>
          {STANDARD_SIZES.map(([sw, sh]) => (
            <tr key={`${sw}x${sh}`}>
              <td>{sw} × {sh}</td>
              {WOODS.map((k) => {
                const p = priceFrame({ w: sw, h: sh, face, mat: Math.max(0, mat), wood: k, ship, batch }, rates)
                const t = marketTone(p.market.position)
                return <td key={k} style={{ color: t.fg }} title={`${money(p.perHour)}/hr · market ${money(p.market.low, false)}–${money(p.market.high, false)}`}>{money(p.price, false)}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {products.length ? (
        <>
          <h4 className="ff-h">Your shop prices</h4>
          <p className="ff-muted">Each product priced with the batch size above, no mat, and its own face width if you have set one.</p>
          <table className="ff-table">
            <thead><tr><th>Product</th><th>Now</th><th>Suggested</th><th>You make</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const size = parseSize(p.size)
                if (!size || !WOODS.includes(p.wood)) return (
                  <tr key={p.id}><td>{p.title}</td><td>{money(+p.price || 0, false)}</td><td className="ff-muted" colSpan={2}>Custom size: price it above</td></tr>
                )
                const s = priceFrame({ w: size[0], h: size[1], face: +p.faceWidth || 1.5, mat: 0, wood: p.wood, ship, batch }, rates)
                const now = +p.price || 0
                const nowFees = now * (rates.stripePct / 100) + rates.stripeFixed
                const nowPerHour = (now - nowFees - s.materials) / s.hours
                const low = now < s.price
                return (
                  <tr key={p.id}>
                    <td>{p.title}</td>
                    <td>{money(now, false)}</td>
                    <td style={{ color: low ? '#a35c00' : undefined }}>{money(s.price, false)}</td>
                    <td style={{ color: nowPerHour < rates.hourlyRate ? '#a35c00' : undefined }}>{money(nowPerHour)}/hr at today’s price</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </>
      ) : null}
    </div>
  )
}

const CSS = `
.ff-flag { margin: 8px 0 12px; padding: 8px 12px; border: 1.5px solid #E8724A; border-radius: 8px; font-size: 13px; line-height: 1.45; }
.ff-price { margin: 0 0 32px; padding: 24px; border: 1px solid var(--theme-elevation-150); border-radius: 12px; background: var(--theme-elevation-50); }
.ff-price-inputs { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 20px; }
.ff-price-inputs label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
.ff-price-inputs input, .ff-price-inputs select { font: inherit; font-weight: 400; padding: 8px 10px; border-radius: 6px; border: 1px solid var(--theme-elevation-200); background: var(--theme-input-bg, var(--theme-elevation-0)); color: var(--theme-text); }
.ff-price-result { border-top: 1px solid var(--theme-elevation-150); padding-top: 20px; }
.ff-price-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; align-items: flex-end; margin-bottom: 16px; }
.ff-big { font-size: 44px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
.ff-muted { color: var(--theme-elevation-600); font-size: 13px; font-weight: 400; }
.ff-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.ff-chip { font-size: 13px; padding: 6px 10px; border-radius: 999px; background: var(--theme-elevation-100); }
.ff-table { width: 100%; border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums; }
.ff-table td, .ff-table th { padding: 7px 8px; border-bottom: 1px solid var(--theme-elevation-100); text-align: left; }
.ff-table td:last-child, .ff-table th:last-child { text-align: right; }
.ff-grid td:not(:first-child), .ff-grid th:not(:first-child) { text-align: right; }
.ff-table .ff-sub td { font-weight: 700; border-top: 1px solid var(--theme-elevation-300); }
.ff-h { margin: 28px 0 4px; }
.ff-print { display: inline-flex; padding: 8px 14px; border-radius: 8px; background: var(--theme-elevation-900); color: var(--theme-elevation-0); font-weight: 600; font-size: 13px; text-decoration: none; }
`
