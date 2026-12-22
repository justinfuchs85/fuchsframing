/**
 * One corner of the frame, lying face up, drawn in true isometric (30° axes, nothing foreshortened)
 * from the frame's own numbers. What you see matches the shop photos: the 45° miter across the
 * front, and the spline key as a thin band in the thickness, parallel to the front, showing on both
 * outside edges where the corner was kerfed. The key's buried edge is a dashed hidden line.
 * Construction lines are the real edges and the miter carried on past the wood, nothing else.
 */
type P3 = [number, number, number]

const C30 = Math.cos(Math.PI / 6)
const S30 = 0.5

export function CornerSketch({ face = 1.5, depth = 0.75 }: { face?: number; depth?: number }) {
  const F = face
  const T = depth
  const L = Math.max(3.2 * F, 4.5) // how much of each stick to show
  const kerf = 0.125
  const leg = Math.min(0.6, F * 0.45) // how far the kerf runs in from the corner, along each edge
  const z0 = T / 2 - kerf / 2
  const z1 = T / 2 + kerf / 2

  const s = 34 // px per inch, refit below
  const p = ([x, y, z]: P3): [number, number] => [(x - y) * C30 * s, -(x + y) * S30 * s - z * s]
  const pts = (...a: P3[]) => a.map((q) => p(q).map((n) => n.toFixed(1)).join(' ')).join(' ')
  const line = (a: P3, b: P3) => `M${pts(a)} ${pts(b)}`
  // an edge carried on past both ends, as a drafting line would be
  const over = (a: P3, b: P3, before: number, after: number) => {
    const d: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const n = Math.hypot(...d)
    const u = d.map((v) => v / n) as P3
    return line([a[0] - u[0] * before, a[1] - u[1] * before, a[2] - u[2] * before], [b[0] + u[0] * after, b[1] + u[1] * after, b[2] + u[2] * after])
  }

  const top = `M${pts([0, 0, T], [L, 0, T], [L, F, T], [F, F, T], [F, L, T], [0, L, T])}Z`
  const sideA = `M${pts([0, 0, 0], [L, 0, 0], [L, 0, T], [0, 0, T])}Z` // outside edge of one stick
  const sideB = `M${pts([0, 0, 0], [0, L, 0], [0, L, T], [0, 0, T])}Z` // and the other
  const keyA = `M${pts([0, 0, z0], [leg, 0, z0], [leg, 0, z1], [0, 0, z1])}Z`
  const keyB = `M${pts([0, 0, z0], [0, leg, z0], [0, leg, z1], [0, 0, z1])}Z`

  const construct = [
    over([0, 0, T], [F, F, T], 0.9, 1.1), // the miter line, carried on through both corners
    over([0, 0, 0], [0, 0, T], 0.7, 0.9), // plumb through the outside corner
    over([0, 0, T], [L, 0, T], 0.8, 0.9), // the two front edges
    over([0, 0, T], [0, L, T], 0.8, 0.9),
    over([0, 0, 0], [L, 0, 0], 0, 0.9), // the two back edges
    over([0, 0, 0], [0, L, 0], 0, 0.9),
    over([F, F, T], [F, L, T], 0, 0.9), // inside edges of the front
    over([F, F, T], [L, F, T], 0, 0.9),
  ].join('')

  // fit everything, overruns included, into the box
  const all: P3[] = [
    [-0.9 * 0.7, -0.9 * 0.7, T],
    [F + 0.8, F + 0.8, T],
    [L + 0.9, 0, T],
    [0, L + 0.9, T],
    [0, 0, -0.7],
    [0, 0, T + 0.9],
    [L + 0.9, F, T],
    [F, L + 0.9, T],
  ]
  const xy = all.map(p)
  const pad = 6
  const minX = Math.min(...xy.map((q) => q[0])) - pad
  const minY = Math.min(...xy.map((q) => q[1])) - pad
  const w = Math.max(...xy.map((q) => q[0])) - minX + pad
  const h = Math.max(...xy.map((q) => q[1])) - minY + pad

  return (
    <svg className="corner-sketch" aria-hidden="true" viewBox={`${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`} fill="none">
      <g className="construct">
        <path d={construct} />
      </g>
      <g className="edge">
        <path d={top} />
        <path d={sideA} />
        <path d={sideB} />
        <path d={line([0, 0, T], [F, F, T])} />
      </g>
      <path className="spline" d={`${keyA}${keyB}`} />
      <g className="hidden">
        <path d={line([leg, 0, T / 2], [0, leg, T / 2])} />
      </g>
    </svg>
  )
}
