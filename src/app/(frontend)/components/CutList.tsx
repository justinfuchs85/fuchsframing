// A typical 11 × 14 picture frame: 1½ in face, ¾ in thick, ¼ in rabbet.
// Plain numbers so they are easy to correct.
const PARTS = [
  { id: 'A', part: 'Rails, top and bottom', qty: 2, stock: 'Walnut', size: '1½ × ¾ × 13½' },
  { id: 'B', part: 'Stiles, left and right', qty: 2, stock: 'Walnut', size: '1½ × ¾ × 16½' },
  { id: 'C', part: 'Corner splines', qty: 4, stock: 'Contrast', size: '⅛ × ¾ × 1½', spline: true },
  { id: 'D', part: 'Glazing', qty: 1, stock: '', size: '11 × 14' },
  { id: 'E', part: 'Backing board', qty: 1, stock: '', size: '11 × 14' },
  { id: 'F', part: 'Hanging hardware', qty: 1, stock: '', size: 'set' },
]

export function CutListSheet() {
  return (
    <div className="cutlist-sheet">
      <div className="sheet-head">
        <h3>Cut list</h3>
        <span>11 × 14 picture frame · in</span>
      </div>
      <table className="cut-table">
        <thead>
          <tr>
            <th scope="col">Part</th>
            <th scope="col">Name</th>
            <th scope="col" className="num">Qty</th>
            <th scope="col" className="hide-sm">Stock</th>
            <th scope="col" className="num">W × T × L</th>
          </tr>
        </thead>
        <tbody>
          {PARTS.map((p) => (
            <tr key={p.id} className={p.spline ? 'is-spline' : ''}>
              <td>{p.id}</td>
              <td>{p.part}</td>
              <td className="num">{p.qty}</td>
              <td className="hide-sm">{p.stock || '—'}</td>
              <td className="num">{p.size}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sheet-foot">
        <span>All miters 45°</span>
        <span>Yours get measured off your art.</span>
      </div>
    </div>
  )
}

/** Front view of the frame from the cut list, drawn to scale (13½ × 16½ outside). */
export function Elevation() {
  const x = 50, y = 40, w = 250, h = 305.6, f = 27.8
  const X = x + w, Y = y + h
  const ink = '#1B2232'
  const wood = '#5e3f2c'
  const spline = (cx: number, cy: number, sx: number, sy: number) => (
    // a short stroke across the miter, pointing into the corner
    <line x1={cx + sx * 4} y1={cy + sy * 13} x2={cx + sx * 13} y2={cy + sy * 4} stroke="#E8724A" strokeWidth="4" />
  )
  return (
    <figure style={{ margin: 0 }}>
      <svg className="elevation" viewBox="0 0 360 420" role="img" aria-label="Front view of an 11 by 14 frame: 13 and a half by 16 and a half inches outside, with splined miter corners">
        <defs>
          <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
          </pattern>
        </defs>
        {/* four mitered pieces */}
        <polygon points={`${x},${y} ${X},${y} ${X - f},${y + f} ${x + f},${y + f}`} fill={wood} />
        <polygon points={`${x},${Y} ${X},${Y} ${X - f},${Y - f} ${x + f},${Y - f}`} fill={wood} />
        <polygon points={`${x},${y} ${x + f},${y + f} ${x + f},${Y - f} ${x},${Y}`} fill="#4a3122" />
        <polygon points={`${X},${y} ${X - f},${y + f} ${X - f},${Y - f} ${X},${Y}`} fill="#4a3122" />
        <rect x={x} y={y} width={w} height={h} fill="url(#grain)" />
        {/* miter seams */}
        {[[x, y, x + f, y + f], [X, y, X - f, y + f], [x, Y, x + f, Y - f], [X, Y, X - f, Y - f]].map(([a, b, c, d], i) => (
          <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#F7F3EC" strokeWidth="1" opacity="0.7" />
        ))}
        {spline(x, y, 1, 1)}
        {spline(X, y, -1, 1)}
        {spline(x, Y, 1, -1)}
        {spline(X, Y, -1, -1)}
        {/* sight opening */}
        <rect x={x + f} y={y + f} width={w - 2 * f} height={h - 2 * f} fill="#F7F3EC" stroke={ink} strokeOpacity="0.25" />
        <text x={x + w / 2} y={y + h / 2 - 4} textAnchor="middle">sight opening</text>
        <text x={x + w / 2} y={y + h / 2 + 12} textAnchor="middle">10½ × 13½</text>
        {/* part letters */}
        {[['A', x + w / 2, y + f / 2], ['A', x + w / 2, Y - f / 2], ['B', x + f / 2, y + h / 2], ['B', X - f / 2, y + h / 2]].map(([l, cx, cy], i) => (
          <g key={i}>
            <circle cx={cx as number} cy={cy as number} r="8" fill="#F7F3EC" />
            <text x={cx as number} y={(cy as number) + 4} textAnchor="middle" style={{ fill: ink }}>{l}</text>
          </g>
        ))}
        {/* dimensions */}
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
        <rect x={x + w / 2 - 24} y={y - 30} width="48" height="16" fill="#FBF9F5" />
        <text x={x + w / 2} y={y - 18} textAnchor="middle">13½</text>
        <g transform={`translate(${X + 26} ${y + h / 2}) rotate(-90)`}>
          <rect x="-24" y="-12" width="48" height="16" fill="#FBF9F5" />
          <text x="0" y="0" textAnchor="middle">16½</text>
        </g>
        <text x={x - 30} y={Y - f / 2 + 4} textAnchor="end">1½</text>
        <text x={x + w / 2} y={Y + 30} textAnchor="middle">FRONT VIEW · TO SCALE</text>
      </svg>
    </figure>
  )
}

