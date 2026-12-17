'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import { inches, money } from '@/lib/format'
import { benchMatch, calc, FLOAT, type BenchItem, MAT_OVERLAP, parts, RABBET, RABBET_DEPTH, suggestFrame, THICK, WOODS, woodOf, x2, type Calc, type WoodKey } from '@/lib/cutlist'

const FACES = [1, 1.5, 2]
const FIT = -1 // the mat option that sizes the mat to a frame size instead of a standard border
const MATS = [0, 2, 3, FIT]
const MIN = 4
const MAX = 48

// Sketches that take turns in the art opening. Ink only, transparent, in /public/sketches.
const SKETCHES = ['beaver', 'raccoon', 'owl', 'bear', 'hedgehog', 'fox', 'squirrel', 'deer']

const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'))
  return Number.isFinite(n) ? n : NaN
}

export function CutListTool({ bench = [] }: { bench?: BenchItem[] }) {
  const [w, setW] = useState('11')
  const [h, setH] = useState('14')
  const [face, setFace] = useState(1.5)
  const [mat, setMat] = useState(0)
  const [wood, setWood] = useState<WoodKey>('walnut')
  const [kind, setKind] = useState<'picture' | 'float'>('picture')
  const [depth, setDepth] = useState('1.5')
  const [fw, setFw] = useState('')
  const [fh, setFh] = useState('')
  // a different creature on each page load
  const [art, setArt] = useState(-1)
  useEffect(() => setArt(Math.floor(Math.random() * SKETCHES.length)), [])

  const W = num(w)
  const H = num(h)
  const okW = W >= MIN && W <= MAX
  const okH = H >= MIN && H <= MAX
  const valid = okW && okH
  const FW = num(fw)
  const FH = num(fh)
  const fitting = mat === FIT
  const okFrame = FW >= MIN && FW <= MAX + 12 && FH >= MIN && FH <= MAX + 12
  const isFloat = kind === 'float'
  const D = num(depth)
  const okDepth = D >= 0.5 && D <= 4
  const c = useMemo(
    () =>
      valid && (!isFloat || okDepth)
        ? calc(W, H, face, fitting ? 0 : mat, wood, !isFloat && fitting && okFrame ? { size: [FW, FH] } : null, isFloat ? { depth: D } : null)
        : null,
    [valid, W, H, face, mat, wood, fitting, okFrame, FW, FH, isFloat, okDepth, D],
  )
  const pickMat = (m: number) => {
    // start the frame size at a common size that leaves room for a mat
    if (m === FIT && !fw && valid) {
      const [a, b] = suggestFrame(W, H)
      setFw(String(a))
      setFh(String(b))
    }
    setMat(m)
  }
  const wd = woodOf(wood)

  const onBench = c ? benchMatch(c, bench) : null
  const matQ: Record<string, string> = fitting ? (okFrame ? { mat: 'custom', fw: String(FW), fh: String(FH) } : {}) : mat ? { mat: String(mat) } : {}
  const quote = new URLSearchParams(
    valid ? (isFloat ? { w: String(W), h: String(H), wood, type: 'float', ...(okDepth ? { depth: String(D) } : {}) } : { w: String(W), h: String(H), face: String(face), wood, ...matQ }) : {},
  ).toString()

  return (
    <>
    <div className="cutlist-grid">
      <div className="cut-drawing">
        {c ? (
          <>
            <FrontView c={c} sketch={art >= 0 ? SKETCHES[art] : null} />
            <SectionView c={c} />
          </>
        ) : (
          <div className="cut-empty">Enter a size between {MIN} and {MAX} inches.</div>
        )}
      </div>
      <div className="cutlist-sheet">
        <div className="sheet-head">
          <h3>Cut list</h3>
          <span>{valid ? `${x2([W, H])} in ${isFloat ? 'canvas' : 'art'}, ${wd.label.toLowerCase()}` : isFloat ? 'Your canvas' : 'Your art'}</span>
        </div>
        <form className="cut-inputs" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="field wide">
            <legend>Framing</legend>
            <div className="seg">
              {(
                [
                  ['picture', 'Print or photo'],
                  ['float', 'Canvas'],
                ] as const
              ).map(([k, l]) => (
                <button type="button" key={k} className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => setKind(k)}>
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="field wood-pick">
            <legend>Wood</legend>
            <div className="wood-opts">
              {WOODS.map((o) => (
                <button type="button" key={o.key} className={o.key === wood ? 'on' : ''} aria-pressed={o.key === wood} onClick={() => setWood(o.key)}>
                  <span className={`chip-wood swatch-${o.key}`} aria-hidden />
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="field">
            <span>{isFloat ? 'Canvas width (in)' : 'Art width (in)'}</span>
            <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} aria-invalid={!okW} />
          </label>
          <label className="field">
            <span>{isFloat ? 'Canvas height (in)' : 'Art height (in)'}</span>
            <input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} aria-invalid={!okH} />
          </label>
          {isFloat ? (
            <>
              <label className="field">
                <span>Canvas depth (in)</span>
                <input inputMode="decimal" value={depth} onChange={(e) => setDepth(e.target.value)} aria-invalid={!okDepth} />
              </label>
              <p className="cut-hint">Front to back. Most canvases are ¾ or 1½ in. A float frame leaves a {inches(FLOAT.gap)} in gap round the canvas, with no glass or mat.</p>
            </>
          ) : (
            <>
          <Seg legend="Face width" options={FACES} value={face} onChange={setFace} fmt={(f) => `${inches(f)} in`} />
          <Seg legend="Mat" options={MATS} value={mat} onChange={pickMat} fmt={(m) => (m === FIT ? 'Fit a frame' : m ? `${m} in` : 'None')} />
            </>
          )}
          {!isFloat && fitting ? (
            <>
              <label className="field">
                <span>Frame width (in)</span>
                <input inputMode="decimal" value={fw} onChange={(e) => setFw(e.target.value)} aria-invalid={!okFrame} />
              </label>
              <label className="field">
                <span>Frame height (in)</span>
                <input inputMode="decimal" value={fh} onChange={(e) => setFh(e.target.value)} aria-invalid={!okFrame} />
              </label>
              <p className="cut-hint">The size the frame holds, like a 16 × 20 you already have a spot for. The mat fills the space around your art.</p>
            </>
          ) : null}
        </form>
        {c ? (
          <table className="cut-table">
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col">Name</th>
                <th scope="col" className="num">Qty</th>
                <th scope="col" className="num">Size</th>
              </tr>
            </thead>
            <tbody aria-live="polite">
              {c.float ? (
                parts(c).map((p) => (
                  <tr key={p.id} className={p.spline ? 'is-spline' : undefined}>
                    <td>{p.id}</td>
                    <td>{p.spline ? `Splines, ${p.stock.toLowerCase()}` : p.id === 'D' ? 'Screws' : p.name}</td>
                    <td className="num">{p.qty}</td>
                    <td className="num">{p.id === 'D' ? `#8 × ${p.size.replace(' long', '')}` : p.size}</td>
                  </tr>
                ))
              ) : (
              <>
              <tr><td>A</td><td>Rails</td><td className="num">2</td><td className="num">{inches(c.face)} × {inches(THICK)} × {inches(c.outside[0])}</td></tr>
              <tr><td>B</td><td>Stiles</td><td className="num">2</td><td className="num">{inches(c.face)} × {inches(THICK)} × {inches(c.outside[1])}</td></tr>
              <tr className="is-spline"><td>C</td><td>Splines, {woodOf(wd.spline).label.toLowerCase()}</td><td className="num">4</td><td className="num">⅛ × {inches(THICK)} × {inches(Math.min(1.5, c.face))}</td></tr>
              <tr><td>D</td><td>Glazing</td><td className="num">1</td><td className="num">{x2(c.fits)}</td></tr>
              {c.matOpening ? (
                <tr><td>E</td><td>Mat, {x2(c.matOpening)} window</td><td className="num">1</td><td className="num">{x2(c.fits)}</td></tr>
              ) : null}
              <tr><td>{c.matOpening ? 'F' : 'E'}</td><td>Backing board</td><td className="num">1</td><td className="num">{x2(c.fits)}</td></tr>
              </>
              )}
            </tbody>
          </table>
        ) : null}
        {c?.problem?.public ? <p className="cut-warn" role="status">{c.problem.public}</p> : null}
        {onBench ? (
          <Link className={onBench.img ? 'cut-bench' : 'cut-bench no-img'} href={`/shop/${onBench.slug}`}>
            {onBench.img ? <img src={onBench.img} alt="" /> : null}
            <span className="cut-bench-text">
              <b>{onBench.ready ? 'This one’s already made' : 'This one’s in the shop'}</b>
              <span>
                {onBench.title}, {money(onBench.price)}. {onBench.ready ? 'Ready to ship.' : onBench.leadTime ? `${onBench.leadTime.replace(/\.$/, '')}.` : 'Made to order at the listed price.'}
              </span>
            </span>
            <span className="cut-bench-go">See it</span>
          </Link>
        ) : null}
        <div className="sheet-foot">
          <span>{c ? `Outside ${x2(c.outside)} in. Miters 45°, splined.${c.float ? ' No glass, mat or backing.' : ''}` : 'Miters 45°, splined.'}</span>
        </div>
        <Link href={quote ? `/custom-framing?${quote}` : '/custom-framing'} className="btn btn-block cut-cta">
          Get a quote for this frame
        </Link>
      </div>
    </div>
    {/* on small screens the section shows here, after the pinned front view lets go */}
    {c ? <div className="cut-section-after"><SectionView c={c} /></div> : null}
    </>
  )
}

function Seg<T extends number>({ legend, options, value, onChange, fmt }: { legend: string; options: T[]; value: T; onChange: (v: T) => void; fmt: (v: T) => string }) {
  return (
    <fieldset className="field wide">
      <legend>{legend}</legend>
      <div className="seg">
        {options.map((o) => (
          <button type="button" key={o} className={o === value ? 'on' : ''} aria-pressed={o === value} onClick={() => onChange(o)}>
            {fmt(o)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/* ---------------- Drawing helpers ---------------- */

const TICK = 4 // half-length of the 45° dimension tick
const GAP = 4 // gap between the object and an extension line

/** Horizontal dimension: extension lines from the object, ticked line, number above. */
function HDim({ x1, x2, y, from, label }: { x1: number; x2: number; y: number; from: number; label: string }) {
  return (
    <g className="dimn">
      <line x1={x1} y1={from - GAP} x2={x1} y2={y - 6} />
      <line x1={x2} y1={from - GAP} x2={x2} y2={y - 6} />
      <line x1={x1 - 6} y1={y} x2={x2 + 6} y2={y} />
      <line className="tick" x1={x1 - TICK} y1={y + TICK} x2={x1 + TICK} y2={y - TICK} />
      <line className="tick" x1={x2 - TICK} y1={y + TICK} x2={x2 + TICK} y2={y - TICK} />
      <text x={(x1 + x2) / 2} y={y - 6} textAnchor="middle">{label}</text>
    </g>
  )
}

/** Vertical dimension beside the object, number reading bottom to top. */
function VDim({ y1, y2, x, from, label, side = 'right' }: { y1: number; y2: number; x: number; from: number; label: string; side?: 'left' | 'right' }) {
  const dir = side === 'right' ? 1 : -1
  return (
    <g className="dimn">
      <line x1={from + dir * GAP} y1={y1} x2={x + dir * 6} y2={y1} />
      <line x1={from + dir * GAP} y1={y2} x2={x + dir * 6} y2={y2} />
      <line x1={x} y1={y1 - 6} x2={x} y2={y2 + 6} />
      <line className="tick" x1={x - TICK} y1={y1 + TICK} x2={x + TICK} y2={y1 - TICK} />
      <line className="tick" x1={x - TICK} y1={y2 + TICK} x2={x + TICK} y2={y2 - TICK} />
      <text transform={`translate(${x - 6} ${(y1 + y2) / 2}) rotate(-90)`} textAnchor="middle">{label}</text>
    </g>
  )
}

/** Part callout: a small circle with a leader line to the part. */
function Balloon({ x, y, tx, ty, l }: { x: number; y: number; tx: number; ty: number; l: string }) {
  const r = 8
  const d = Math.hypot(tx - x, ty - y) || 1
  return (
    <g className="balloon">
      <line x1={x + ((tx - x) / d) * r} y1={y + ((ty - y) / d) * r} x2={tx} y2={ty} />
      <circle cx={tx} cy={ty} r="1.6" className="dot" />
      <circle cx={x} cy={y} r={r} />
      <text x={x} y={y + 3.5} textAnchor="middle">{l}</text>
    </g>
  )
}

/* ---------------- Front view ---------------- */

export function FrontView({ c, sketch }: { c: Calc; sketch: string | null }) {
  const s = Math.min(260 / c.outside[0], 300 / c.outside[1])
  const W = c.outside[0] * s
  const H = c.outside[1] * s
  const F = c.face * s
  const R = RABBET * s
  const x = 60 + (260 - W) / 2
  const y = 64
  const X = x + W
  const Y = y + H
  const b = c.borders
  const vbH = Y + (c.custom && b ? 78 : 62)

  // spline keys, seen from the front as small wedges at each outside corner
  const k = Math.min(F * 0.62, 18)
  const keys = [
    [x, y, 1, 1],
    [X, y, -1, 1],
    [x, Y, 1, -1],
    [X, Y, -1, -1],
  ].map(([cx, cy, sx, sy]) => `${cx},${cy} ${cx + sx * k},${cy} ${cx},${cy + sy * k}`)

  const mo = c.matOpening ? { w: c.matOpening[0] * s, h: c.matOpening[1] * s } : null
  const inner = { x: x + F, y: y + F, w: W - 2 * F, h: H - 2 * F }
  // the mat window sits where its borders put it: off center when the bottom is weighted
  const win = mo && b ? { x: inner.x - R + b.side * s, y: inner.y - R + b.top * s, w: mo.w, h: mo.h } : null
  // a float: the canvas sits inside the walls with a gap all round, and the ledge hides behind it
  const gp = FLOAT.gap * s
  const canvas = c.float ? { x: inner.x + gp, y: inner.y + gp, w: inner.w - 2 * gp, h: inner.h - 2 * gp } : null
  const ledgeIn = c.float ? (FLOAT.gap + FLOAT.reach) * s : 0
  const ax = x + W * 0.3 // where section A–A cuts the top rail
  const tile = 22 * s // one photo tile covers about 22 in of board
  const id = `wd-${c.wood}`
  const sp = woodOf(c.wood).spline
  // each piece gets its own stretch of the board, rails with the grain running across, stiles up and down
  const grain = (key: string, rot: number, dx: number, dy: number, wood: WoodKey) => (
    <pattern id={`${id}-${key}`} patternUnits="userSpaceOnUse" width={tile} height={tile} patternTransform={`translate(${dx} ${dy}) rotate(${rot})`}>
      <image href={`/wood/${wood}.jpg`} width={tile} height={tile} preserveAspectRatio="none" />
    </pattern>
  )

  return (
    <svg className="drawing" viewBox={`0 0 380 ${vbH}`} role="img" aria-label={`Front view, ${x2(c.outside)} inches outside${b ? (c.custom ? `, with a mat fitted to a ${x2(c.fits)} frame` : `, with a ${inches(b.side)} inch mat`) : ''}`}>
      <defs>
        {grain('top', 0, x - tile * 0.13, y, c.wood)}
        {grain('bot', 0, x - tile * 0.61, Y, c.wood)}
        {grain('left', 90, x, y - tile * 0.37, c.wood)}
        {grain('right', 90, X, y - tile * 0.81, c.wood)}
        {grain('key', 35, x, y, sp)}
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g className="wood">
        <polygon points={`${x},${y} ${X},${y} ${inner.x + inner.w},${inner.y} ${inner.x},${inner.y}`} fill={`url(#${id}-top)`} />
        <polygon points={`${x},${Y} ${X},${Y} ${inner.x + inner.w},${inner.y + inner.h} ${inner.x},${inner.y + inner.h}`} fill={`url(#${id}-bot)`} />
        <polygon points={`${x},${y} ${inner.x},${inner.y} ${inner.x},${inner.y + inner.h} ${x},${Y}`} fill={`url(#${id}-left)`} />
        <polygon points={`${X},${y} ${inner.x + inner.w},${inner.y} ${inner.x + inner.w},${inner.y + inner.h} ${X},${Y}`} fill={`url(#${id}-right)`} />
        <path fillRule="evenodd" fill={`url(#${id}-sheen)`} d={`M${x} ${y}H${X}V${Y}H${x}Z M${inner.x} ${inner.y}V${inner.y + inner.h}H${inner.x + inner.w}V${inner.y}Z`} />
      </g>
      {canvas ? <rect className="float-gap" x={inner.x} y={inner.y} width={inner.w} height={inner.h} /> : null}
      {mo ? (
        <g className="mat">
          <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} />
          <rect className="mat-win" x={win!.x} y={win!.y} width={mo.w} height={mo.h} />
          <rect className="bevel" x={win!.x + 2.5} y={win!.y + 2.5} width={mo.w - 5} height={mo.h - 5} />
        </g>
      ) : null}
      {(() => {
        // the art: a woodland sketch in the opening (the mat window, or the sight opening with no mat)
        const box = canvas || win || inner
        const pad = Math.min(box.w, box.h) * 0.08
        return (
          <g className="art-slot">
            {!mo ? <rect className={canvas ? 'art-paper canvas-edge' : 'art-paper'} x={box.x} y={box.y} width={box.w} height={box.h} /> : null}
            {sketch ? <image key={sketch} className="sketch" href={`/sketches/${sketch}.webp`} x={box.x + pad} y={box.y + pad} width={box.w - 2 * pad} height={box.h - 2 * pad} preserveAspectRatio="xMidYMid meet" /> : null}
          </g>
        )
      })()}
      {/* hidden line: edge of the rabbet behind the face */}
      {c.float ? (
        <rect className="hidden on-paper" x={inner.x + ledgeIn} y={inner.y + ledgeIn} width={inner.w - 2 * ledgeIn} height={inner.h - 2 * ledgeIn} />
      ) : (
        <rect className="hidden" x={inner.x - R} y={inner.y - R} width={inner.w + 2 * R} height={inner.h + 2 * R} />
      )}
      <rect className="obj" x={x} y={y} width={W} height={H} />
      <rect className="obj thin" x={inner.x} y={inner.y} width={inner.w} height={inner.h} />
      {[[x, y, inner.x, inner.y], [X, y, inner.x + inner.w, inner.y], [x, Y, inner.x, inner.y + inner.h], [X, Y, inner.x + inner.w, inner.y + inner.h]].map(([a, b, cc, d], i) => (
        <line key={i} className="obj thin" x1={a} y1={b} x2={cc} y2={d} />
      ))}
      {keys.map((p, i) => <polygon key={i} className="key" points={p} fill={`url(#${id}-key)`} />)}


      <g className="cutline">
        <line x1={ax} y1={y - 12} x2={ax} y2={y + F + 12} />
        <path d={`M${ax} ${y - 12}h-10`} />
        <path d={`M${ax} ${y + F + 12}h-10`} />
        <text x={ax - 14} y={y - 8} textAnchor="end">A</text>
        <text x={ax - 14} y={y + F + 16} textAnchor="end" className="cut-label-in">A</text>
      </g>

      <HDim x1={x} x2={X} y={y - 30} from={y} label={inches(c.outside[0])} />
      <VDim y1={y} y2={Y} x={X + 28} from={X} label={inches(c.outside[1])} />

      <Balloon x={x + W * 0.72} y={Y + 26} tx={x + W * 0.72} ty={Y - F / 2} l="A" />
      <Balloon x={x - 30} y={y + H * 0.62} tx={x + F / 2} ty={y + H * 0.62} l="B" />
      <Balloon x={x - 30} y={y - 16} tx={x + k * 0.3} ty={y + k * 0.3} l="C" />

      <text className="caption" x={x} y={Y + 30}>Front view</text>
      <text className="caption sub" x={x} y={Y + 46}>
        {c.float ? `Canvas ${x2(c.art)}, ${inches(FLOAT.gap)} gap all round` : `${c.matOpening ? 'Mat window' : 'Sight'} ${x2(c.matOpening || c.sight)}`}
      </text>
      {c.custom && b ? (
        <text className="caption sub" x={x} y={Y + 62}>{`Mat ${inches(b.side)} sides, ${b.top === b.bottom ? `${inches(b.top)} top and bottom` : `${inches(b.top)} top, ${inches(b.bottom)} bottom`}`}</text>
      ) : null}
    </svg>
  )
}

/* ---------------- Section A–A ---------------- */

export function SectionView({ c }: { c: Calc }) {
  if (c.float) return <FloatSection c={c} />
  const S = 84 // drawing units per inch: enlarged so the profile reads
  const F = c.face * S
  const T = THICK * S
  const R = RABBET * S
  const D = RABBET_DEPTH * S
  const ox = 46
  const oy = 52
  const tail = 70 // how far the layers run into the opening before the break line

  const layers = [
    { name: 'Glazing', t: 3 / 32, cls: 'glass' },
    ...(c.matOpening ? [{ name: 'Mat', t: 1 / 16, cls: 'matl' }] : []),
    { name: 'Art', t: 1 / 32, cls: 'art' },
    { name: 'Backing', t: 1 / 8, cls: 'back' },
  ]
  let yy = oy + T - D
  const stack = layers.map((l) => {
    const r = { ...l, y: yy, h: Math.max(3, l.t * S) }
    yy += r.h
    return r
  })
  const stackTop = oy + T - D
  const stackBot = yy
  const x0 = ox + F - R
  const x1 = ox + F + tail
  const profile = `${ox},${oy} ${ox + F},${oy} ${ox + F},${oy + T - D} ${x0},${oy + T - D} ${x0},${oy + T} ${ox},${oy + T}`
  const vbW = x1 + 100
  const vbH = oy + T + 76
  const mid = (stackTop + stackBot) / 2

  return (
    <svg className="drawing drawing-section" viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={`Section through the rail: ${inches(c.face)} inch face, ${inches(THICK)} inch thick, ${inches(RABBET)} by ${inches(RABBET_DEPTH)} inch rabbet`}>
      <defs>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" className="hatch-line" />
        </pattern>
      </defs>
      <polygon points={profile} fill={woodOf(c.wood).tint} opacity="0.35" />
      <polygon points={profile} className="cut" />
      {stack.map((l) => <rect key={l.name} className={`layer ${l.cls}`} x={x0 + 0.5} y={l.y} width={x1 - x0 - 0.5} height={l.h} />)}
      {/* break line where the layers run off into the opening */}
      <path className="brk" d={`M${x1} ${stackTop - 6} L${x1} ${mid - 4} L${x1 + 5} ${mid - 1} L${x1 - 5} ${mid + 2} L${x1} ${mid + 5} L${x1} ${stackBot + 6}`} />
      {stack.map((l, i) => {
        // labels stack in a column to the right; each leader starts on its own layer, spread along it
        const ly = (stackTop + stackBot) / 2 + (i - (stack.length - 1) / 2) * 17
        const px = x0 + 22 + i * 12
        const py = l.y + l.h / 2
        return (
          <g key={l.name} className="leader">
            <circle cx={px} cy={py} r="1.4" className="dot" />
            <polyline points={`${px},${py} ${x1 + 16},${ly} ${x1 + 26},${ly}`} />
            <text x={x1 + 30} y={ly + 3.5}>{l.name}</text>
          </g>
        )
      })}
      <HDim x1={ox} x2={ox + F} y={oy - 22} from={oy} label={inches(c.face)} />
      <VDim y1={oy} y2={oy + T} x={ox - 22} from={ox} label={inches(THICK)} side="left" />
      <g className="dimn">
        <line x1={x0} y1={oy + T + GAP} x2={x0} y2={oy + T + 22} />
        <line x1={ox + F} y1={stackBot + GAP} x2={ox + F} y2={oy + T + 22} />
        <line x1={x0 - 8} y1={oy + T + 16} x2={ox + F + 8} y2={oy + T + 16} />
        <line className="tick" x1={x0 - TICK} y1={oy + T + 16 + TICK} x2={x0 + TICK} y2={oy + T + 16 - TICK} />
        <line className="tick" x1={ox + F - TICK} y1={oy + T + 16 + TICK} x2={ox + F + TICK} y2={oy + T + 16 - TICK} />
        <text x={ox + F + 14} y={oy + T + 20}>{`Rabbet ${inches(RABBET)} × ${inches(RABBET_DEPTH)}`}</text>
      </g>
      <text className="caption" x={ox} y={vbH - 12}>Section A–A, enlarged</text>
    </svg>
  )
}

/* ---------------- Section A–A, canvas float ---------------- */

function FloatSection({ c }: { c: Calc }) {
  const f = c.float!
  const [Qi, Pi] = f.board // into the frame × front to back
  const S = Math.min(84, 150 / Pi) // enlarged, but a deep board still fits
  const T = FLOAT.wall * S
  const G = FLOAT.gap * S
  const L = FLOAT.ledge * S
  const Q = Qi * S
  const P = Pi * S
  const D = f.depth * S
  const ox = 52
  const oy = 46
  const tail = 64 // the canvas runs on past the board before the break line
  const cx = ox + T + G // canvas edge
  const cTop = oy + P - L - D
  const cBot = oy + P - L
  const x1 = ox + Q + tail
  const bar = 0.75 * S // stretcher bar width, roughly: canvases run ¾ in
  const fab = 2 // canvas fabric, drawn a little thick so it reads
  const profile = `${ox},${oy} ${ox + T},${oy} ${ox + T},${oy + P - L} ${ox + Q},${oy + P - L} ${ox + Q},${oy + P} ${ox},${oy + P}`
  const sx = ox + T + G + (FLOAT.reach * S) / 2 // screw position
  const vbW = x1 + 104
  const vbH = oy + P + 70
  const labels = [
    { name: 'Canvas', px: cx + bar + 20, py: cTop + 1 },
    { name: 'Stretcher', px: cx + fab + bar / 2, py: cTop + D * 0.45 },
    { name: 'Screw', px: sx, py: oy + P - L / 2 },
  ]
  return (
    <svg className="drawing drawing-section" viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={`Section through a float frame: ${inches(Qi)} by ${inches(Pi)} inch board with a ${inches(FLOAT.wall)} inch wall, ${inches(FLOAT.ledge)} inch ledge, and the canvas ${inches(FLOAT.gap)} inch from the wall`}>
      <defs>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" className="hatch-line" />
        </pattern>
      </defs>
      <polygon points={profile} fill={woodOf(c.wood).tint} opacity="0.35" />
      <polygon points={profile} className="cut" />
      {/* stretcher bar, with the canvas wrapped round its outer edge and stretched across the front */}
      <rect className="layer back" x={cx + fab} y={cTop + fab} width={bar} height={D - fab} />
      <path className="float-canvas" fill="none" d={`M${x1} ${cTop + fab / 2} H${cx + fab / 2} V${cBot}`} />
      {/* screw up through the ledge into the stretcher */}
      <g className="float-screw">
        <line x1={sx} y1={oy + P + 2} x2={sx} y2={cBot - Math.min(0.5 * S, bar * 0.8)} />
        <line x1={sx - 4} y1={oy + P + 2} x2={sx + 4} y2={oy + P + 2} />
      </g>
      <path className="brk" d={`M${x1} ${cTop - 8} L${x1} ${cTop - 3} L${x1 + 5} ${cTop} L${x1 - 5} ${cTop + 3} L${x1} ${cTop + 6} L${x1} ${cTop + 10}`} />
      {labels.map((l, i) => {
        const ly = cTop + 4 + i * 22
        return (
          <g key={l.name} className="leader">
            <circle cx={l.px} cy={l.py} r="1.4" className="dot" />
            <polyline points={`${l.px},${l.py} ${x1 + 16},${ly} ${x1 + 26},${ly}`} />
            <text x={x1 + 30} y={ly + 3.5}>{l.name}</text>
          </g>
        )
      })}
      <HDim x1={ox} x2={ox + T} y={oy - 22} from={oy} label={inches(FLOAT.wall)} />
      <g className="dimn">
        <text x={ox + T + 3} y={oy - 5}>{`${inches(FLOAT.gap)} gap`}</text>
      </g>
      <VDim y1={oy} y2={oy + P} x={ox - 22} from={ox} label={inches(Pi)} side="left" />
      <g className="dimn">
        <line x1={ox} y1={oy + P + GAP} x2={ox} y2={oy + P + 22} />
        <line x1={ox + Q} y1={oy + P + GAP} x2={ox + Q} y2={oy + P + 22} />
        <line x1={ox - 6} y1={oy + P + 16} x2={ox + Q + 6} y2={oy + P + 16} />
        <line className="tick" x1={ox - TICK} y1={oy + P + 16 + TICK} x2={ox + TICK} y2={oy + P + 16 - TICK} />
        <line className="tick" x1={ox + Q - TICK} y1={oy + P + 16 + TICK} x2={ox + Q + TICK} y2={oy + P + 16 - TICK} />
        <text x={ox + Q + 12} y={oy + P + 20}>{`${inches(Qi)}, ledge ${inches(FLOAT.ledge)}`}</text>
      </g>
      <text className="caption" x={ox} y={vbH - 10}>Section A–A, enlarged</text>
    </svg>
  )
}
