'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { inches } from '@/lib/format'

// Shop numbers: ¾ in thick stock, ¼ in rabbet holding the art on each side.
const THICK = 0.75
const RABBET = 0.25
const FACES = [1, 1.5, 2]
const MIN = 4
const MAX = 48

type Calc = { art: [number, number]; face: number; sight: [number, number]; outside: [number, number]; spline: number }

function calc(w: number, h: number, face: number): Calc {
  const sight: [number, number] = [w - 2 * RABBET, h - 2 * RABBET]
  const outside: [number, number] = [sight[0] + 2 * face, sight[1] + 2 * face]
  return { art: [w, h], face, sight, outside, spline: Math.min(1.5, face) }
}

const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'))
  return Number.isFinite(n) ? n : NaN
}

export function CutListTool() {
  const [w, setW] = useState('11')
  const [h, setH] = useState('14')
  const [face, setFace] = useState(1.5)

  const W = num(w)
  const H = num(h)
  const valid = W >= MIN && W <= MAX && H >= MIN && H <= MAX
  const c = useMemo(() => (valid ? calc(W, H, face) : null), [valid, W, H, face])
  const label = valid ? `${inches(W)} × ${inches(H)}` : ''

  return (
    <div className="cutlist-grid">
      <div className="cut-drawing">{c ? <Elevation c={c} /> : <div className="cut-empty">Enter a size between {MIN} and {MAX} inches.</div>}</div>
      <div className="cutlist-sheet">
        <div className="sheet-head">
          <h3>Cut list</h3>
          <span>{label ? `${label} in art` : 'Your art'}</span>
        </div>
        <form className="cut-inputs" onSubmit={(e) => e.preventDefault()}>
          <label className="field">
            <span>Art width (in)</span>
            <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} aria-invalid={!valid && !(W >= MIN && W <= MAX)} />
          </label>
          <label className="field">
            <span>Art height (in)</span>
            <input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} aria-invalid={!valid && !(H >= MIN && H <= MAX)} />
          </label>
          <fieldset className="field">
            <legend>Face width</legend>
            <div className="seg">
              {FACES.map((f) => (
                <button type="button" key={f} className={f === face ? 'on' : ''} aria-pressed={f === face} onClick={() => setFace(f)}>
                  {inches(f)} in
                </button>
              ))}
            </div>
          </fieldset>
        </form>
        {c ? (
          <table className="cut-table">
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col">Name</th>
                <th scope="col" className="num">Qty</th>
                <th scope="col" className="num">W × T × L</th>
              </tr>
            </thead>
            <tbody aria-live="polite">
              <tr><td>A</td><td>Rails, top and bottom</td><td className="num">2</td><td className="num">{inches(c.face)} × {inches(THICK)} × {inches(c.outside[0])}</td></tr>
              <tr><td>B</td><td>Stiles, left and right</td><td className="num">2</td><td className="num">{inches(c.face)} × {inches(THICK)} × {inches(c.outside[1])}</td></tr>
              <tr className="is-spline"><td>C</td><td>Corner splines</td><td className="num">4</td><td className="num">⅛ × {inches(THICK)} × {inches(c.spline)}</td></tr>
              <tr><td>D</td><td>Glazing</td><td className="num">1</td><td className="num">{inches(c.art[0])} × {inches(c.art[1])}</td></tr>
              <tr><td>E</td><td>Backing board</td><td className="num">1</td><td className="num">{inches(c.art[0])} × {inches(c.art[1])}</td></tr>
            </tbody>
          </table>
        ) : null}
        <div className="sheet-foot">
          <span>{c ? `Outside ${inches(c.outside[0])} × ${inches(c.outside[1])} in. All miters 45°.` : 'All miters 45°.'}</span>
        </div>
        <Link
          href={valid ? `/custom-framing?w=${W}&h=${H}&face=${face}` : '/custom-framing'}
          className="btn btn-block cut-cta"
        >
          Get a quote for this frame
        </Link>
      </div>
    </div>
  )
}

/** Front view of the frame, drawn to scale. */
function Elevation({ c }: { c: Calc }) {
  const s = Math.min(250 / c.outside[0], 300 / c.outside[1])
  const w = c.outside[0] * s
  const h = c.outside[1] * s
  const f = c.face * s
  const x = 50 + (250 - w) / 2
  const y = 40
  const X = x + w
  const Y = y + h
  const ink = '#1B2232'
  const k = Math.min(13, f * 0.55)
  const spline = (cx: number, cy: number, sx: number, sy: number) => (
    <line x1={cx + sx * 3} y1={cy + sy * k} x2={cx + sx * k} y2={cy + sy * 3} stroke="#E8724A" strokeWidth="4" />
  )
  const vbH = Y + 50
  return (
    <svg className="elevation" viewBox={`0 0 360 ${vbH}`} role="img" aria-label={`Front view: ${inches(c.outside[0])} by ${inches(c.outside[1])} inches outside, with splined miter corners`}>
      <defs>
        <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        </pattern>
      </defs>
      <polygon points={`${x},${y} ${X},${y} ${X - f},${y + f} ${x + f},${y + f}`} fill="#5e3f2c" />
      <polygon points={`${x},${Y} ${X},${Y} ${X - f},${Y - f} ${x + f},${Y - f}`} fill="#5e3f2c" />
      <polygon points={`${x},${y} ${x + f},${y + f} ${x + f},${Y - f} ${x},${Y}`} fill="#4a3122" />
      <polygon points={`${X},${y} ${X - f},${y + f} ${X - f},${Y - f} ${X},${Y}`} fill="#4a3122" />
      <rect x={x} y={y} width={w} height={h} fill="url(#grain)" />
      {[[x, y, x + f, y + f], [X, y, X - f, y + f], [x, Y, x + f, Y - f], [X, Y, X - f, Y - f]].map(([a, b, cc, d], i) => (
        <line key={i} x1={a} y1={b} x2={cc} y2={d} stroke="#F7F3EC" strokeWidth="1" opacity="0.7" />
      ))}
      {spline(x, y, 1, 1)}
      {spline(X, y, -1, 1)}
      {spline(x, Y, 1, -1)}
      {spline(X, Y, -1, -1)}
      <rect x={x + f} y={y + f} width={w - 2 * f} height={h - 2 * f} fill="#F7F3EC" stroke={ink} strokeOpacity="0.25" />
      {h - 2 * f > 44 && w - 2 * f > 90 ? (
        <>
          <text x={x + w / 2} y={y + h / 2 - 4} textAnchor="middle">sight opening</text>
          <text x={x + w / 2} y={y + h / 2 + 12} textAnchor="middle">{inches(c.sight[0])} × {inches(c.sight[1])}</text>
        </>
      ) : null}
      {f >= 14
        ? [['A', x + w / 2, y + f / 2], ['A', x + w / 2, Y - f / 2], ['B', x + f / 2, y + h / 2], ['B', X - f / 2, y + h / 2]].map(([l, cx, cy], i) => (
            <g key={i}>
              <circle cx={cx as number} cy={cy as number} r="8" fill="#F7F3EC" />
              <text x={cx as number} y={(cy as number) + 4} textAnchor="middle" style={{ fill: ink }}>{l}</text>
            </g>
          ))
        : null}
      <g stroke={ink} strokeOpacity="0.4">
        <line x1={x} y1={y - 22} x2={X} y2={y - 22} />
        <line x1={x} y1={y - 28} x2={x} y2={y - 16} />
        <line x1={X} y1={y - 28} x2={X} y2={y - 16} />
        <line x1={X + 22} y1={y} x2={X + 22} y2={Y} />
        <line x1={X + 16} y1={y} x2={X + 28} y2={y} />
        <line x1={X + 16} y1={Y} x2={X + 28} y2={Y} />
        <line x1={x - 22} y1={Y - f} x2={x - 22} y2={Y} />
        <line x1={x - 28} y1={Y - f} x2={x - 16} y2={Y - f} />
        <line x1={x - 28} y1={Y} x2={x - 16} y2={Y} />
      </g>
      <rect x={x + w / 2 - 26} y={y - 30} width="52" height="16" fill="#FBF9F5" />
      <text x={x + w / 2} y={y - 18} textAnchor="middle">{inches(c.outside[0])}</text>
      <g transform={`translate(${X + 26} ${y + h / 2}) rotate(-90)`}>
        <rect x="-26" y="-12" width="52" height="16" fill="#FBF9F5" />
        <text x="0" y="0" textAnchor="middle">{inches(c.outside[1])}</text>
      </g>
      <text x={x - 30} y={Y - f / 2 + 4} textAnchor="end">{inches(c.face)}</text>
      <text x={180} y={Y + 32} textAnchor="middle">Front view, to scale</text>
    </svg>
  )
}
