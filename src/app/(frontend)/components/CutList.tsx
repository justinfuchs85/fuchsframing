'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { inches } from '@/lib/format'

// Shop numbers, all in inches. Change these if the shop changes.
const THICK = 0.75 // stock thickness
const RABBET = 0.25 // rabbet width: how far the frame laps over the edge of what it holds
const RABBET_DEPTH = 0.375
const MAT_OVERLAP = 0.125 // a mat window covers ⅛ in of the art on each side
const FACES = [1, 1.5, 2]
const MATS = [0, 2, 3]
const MIN = 4
const MAX = 48

// Real wood photos (CC0 Poly Haven scans, graded to an oil finish). Splines are cut from a contrasting species.
type WoodKey = 'walnut' | 'cherry' | 'oak' | 'maple'
const WOODS: { key: WoodKey; label: string; tint: string; spline: WoodKey }[] = [
  { key: 'walnut', label: 'Walnut', tint: '#5c3c29', spline: 'maple' },
  { key: 'cherry', label: 'Cherry', tint: '#b26e46', spline: 'walnut' },
  { key: 'oak', label: 'Red Oak', tint: '#b88256', spline: 'walnut' },
  { key: 'maple', label: 'Maple', tint: '#e0be92', spline: 'walnut' },
]
const woodOf = (k: WoodKey) => WOODS.find((w) => w.key === k)!

// Sketches that take turns in the art opening. Ink only, transparent, in /public/sketches.
const SKETCHES = ['beaver', 'raccoon', 'owl', 'bear', 'hedgehog', 'fox', 'squirrel', 'deer']
const SKETCH_MS = 6000

type Calc = {
  wood: WoodKey
  art: [number, number]
  face: number
  mat: number
  matOpening: [number, number] | null
  fits: [number, number] // what sits in the rabbet: the art, or the mat around it
  sight: [number, number]
  outside: [number, number]
}

function calc(w: number, h: number, face: number, mat: number, wood: WoodKey): Calc {
  const matOpening: [number, number] | null = mat ? [w - 2 * MAT_OVERLAP, h - 2 * MAT_OVERLAP] : null
  const fits: [number, number] = matOpening ? [matOpening[0] + 2 * mat, matOpening[1] + 2 * mat] : [w, h]
  const sight: [number, number] = [fits[0] - 2 * RABBET, fits[1] - 2 * RABBET]
  const outside: [number, number] = [sight[0] + 2 * face, sight[1] + 2 * face]
  return { wood, art: [w, h], face, mat, matOpening, fits, sight, outside }
}

const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'))
  return Number.isFinite(n) ? n : NaN
}
const x2 = (a: [number, number]) => `${inches(a[0])} × ${inches(a[1])}`

export function CutListTool() {
  const [w, setW] = useState('11')
  const [h, setH] = useState('14')
  const [face, setFace] = useState(1.5)
  const [mat, setMat] = useState(0)
  const [wood, setWood] = useState<WoodKey>('walnut')
  const [art, setArt] = useState(0)
  const nextArt = () => setArt((i) => (i + 1) % SKETCHES.length)

  // start on a random creature, then rotate (unless the visitor prefers less motion)
  useEffect(() => {
    setArt(Math.floor(Math.random() * SKETCHES.length))
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(nextArt, SKETCH_MS)
    return () => window.clearInterval(t)
  }, [])
  // fetch the next one ahead of time so the swap doesn't flash
  useEffect(() => {
    const img = new Image()
    img.src = `/sketches/${SKETCHES[(art + 1) % SKETCHES.length]}.webp`
  }, [art])

  const W = num(w)
  const H = num(h)
  const okW = W >= MIN && W <= MAX
  const okH = H >= MIN && H <= MAX
  const valid = okW && okH
  const c = useMemo(() => (valid ? calc(W, H, face, mat, wood) : null), [valid, W, H, face, mat, wood])
  const wd = woodOf(wood)

  const quote = new URLSearchParams(valid ? { w: String(W), h: String(H), face: String(face), wood, ...(mat ? { mat: String(mat) } : {}) } : {}).toString()

  return (
    <div className="cutlist-grid">
      <div className="cut-drawing">
        {c ? (
          <>
            <FrontView c={c} sketch={SKETCHES[art]} onNext={nextArt} />
            <SectionView c={c} />
          </>
        ) : (
          <div className="cut-empty">Enter a size between {MIN} and {MAX} inches.</div>
        )}
      </div>
      <div className="cutlist-sheet">
        <div className="sheet-head">
          <h3>Cut list</h3>
          <span>{valid ? `${x2([W, H])} in art, ${wd.label.toLowerCase()}` : 'Your art'}</span>
        </div>
        <form className="cut-inputs" onSubmit={(e) => e.preventDefault()}>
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
            <span>Art width (in)</span>
            <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} aria-invalid={!okW} />
          </label>
          <label className="field">
            <span>Art height (in)</span>
            <input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} aria-invalid={!okH} />
          </label>
          <Seg legend="Face width" options={FACES} value={face} onChange={setFace} fmt={(f) => `${inches(f)} in`} />
          <Seg legend="Mat border" options={MATS} value={mat} onChange={setMat} fmt={(m) => (m ? `${m} in` : 'None')} />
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
              <tr><td>A</td><td>Rails, top and bottom, {wd.label.toLowerCase()}</td><td className="num">2</td><td className="num">{inches(c.face)} × {inches(THICK)} × {inches(c.outside[0])}</td></tr>
              <tr><td>B</td><td>Stiles, left and right, {wd.label.toLowerCase()}</td><td className="num">2</td><td className="num">{inches(c.face)} × {inches(THICK)} × {inches(c.outside[1])}</td></tr>
              <tr className="is-spline"><td>C</td><td>Corner splines, {woodOf(wd.spline).label.toLowerCase()}</td><td className="num">4</td><td className="num">⅛ × {inches(THICK)} × {inches(Math.min(1.5, c.face))}</td></tr>
              <tr><td>D</td><td>Glazing</td><td className="num">1</td><td className="num">{x2(c.fits)}</td></tr>
              {c.matOpening ? (
                <tr><td>E</td><td>Mat, {x2(c.matOpening)} window</td><td className="num">1</td><td className="num">{x2(c.fits)}</td></tr>
              ) : null}
              <tr><td>{c.matOpening ? 'F' : 'E'}</td><td>Backing board</td><td className="num">1</td><td className="num">{x2(c.fits)}</td></tr>
            </tbody>
          </table>
        ) : null}
        <div className="sheet-foot">
          <span>{c ? `Outside ${x2(c.outside)} in. Miters 45°, splined.` : 'Miters 45°, splined.'}</span>
        </div>
        <Link href={quote ? `/custom-framing?${quote}` : '/custom-framing'} className="btn btn-block cut-cta">
          Get a quote for this frame
        </Link>
      </div>
    </div>
  )
}

function Seg<T extends number>({ legend, options, value, onChange, fmt }: { legend: string; options: T[]; value: T; onChange: (v: T) => void; fmt: (v: T) => string }) {
  return (
    <fieldset className="field">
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

function FrontView({ c, sketch, onNext }: { c: Calc; sketch: string; onNext: () => void }) {
  const s = Math.min(260 / c.outside[0], 300 / c.outside[1])
  const W = c.outside[0] * s
  const H = c.outside[1] * s
  const F = c.face * s
  const R = RABBET * s
  const x = 60 + (260 - W) / 2
  const y = 64
  const X = x + W
  const Y = y + H
  const vbH = Y + 62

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
    <svg className="drawing" viewBox={`0 0 380 ${vbH}`} role="img" aria-label={`Front view, ${x2(c.outside)} inches outside${c.mat ? `, with a ${c.mat} inch mat` : ''}`}>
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
      {mo ? (
        <g className="mat">
          <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} />
          <rect className="mat-win" x={x + W / 2 - mo.w / 2} y={y + H / 2 - mo.h / 2} width={mo.w} height={mo.h} />
          <rect className="bevel" x={x + W / 2 - mo.w / 2 + 2.5} y={y + H / 2 - mo.h / 2 + 2.5} width={mo.w - 5} height={mo.h - 5} />
        </g>
      ) : null}
      {(() => {
        // the art: a woodland sketch in the opening (the mat window, or the sight opening with no mat)
        const box = mo ? { x: x + W / 2 - mo.w / 2, y: y + H / 2 - mo.h / 2, w: mo.w, h: mo.h } : inner
        const pad = Math.min(box.w, box.h) * 0.08
        return (
          <g className="art-slot" onClick={onNext}>
            <title>Next sketch</title>
            {!mo ? <rect className="art-paper" x={box.x} y={box.y} width={box.w} height={box.h} /> : null}
            <image key={sketch} className="sketch" href={`/sketches/${sketch}.webp`} x={box.x + pad} y={box.y + pad} width={box.w - 2 * pad} height={box.h - 2 * pad} preserveAspectRatio="xMidYMid meet" />
          </g>
        )
      })()}
      {/* hidden line: edge of the rabbet behind the face */}
      <rect className="hidden" x={inner.x - R} y={inner.y - R} width={inner.w + 2 * R} height={inner.h + 2 * R} />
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
      <text className="caption sub" x={x} y={Y + 46}>{`${c.matOpening ? 'Mat window' : 'Sight'} ${x2(c.matOpening || c.sight)}`}</text>
    </svg>
  )
}

/* ---------------- Section A–A ---------------- */

function SectionView({ c }: { c: Calc }) {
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
    ...(c.mat ? [{ name: 'Mat', t: 1 / 16, cls: 'matl' }] : []),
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
