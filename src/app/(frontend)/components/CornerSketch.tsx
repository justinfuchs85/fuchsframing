/** A mitered corner sketched in perspective, with the construction lines left running past it. */
export function CornerSketch() {
  return (
    <svg className="corner-sketch" aria-hidden="true" viewBox="0 0 420 200" fill="none">
      {/* construction lines, off to the vanishing points */}
      <g className="construct">
        <path d="M0 176 420 8M0 197 420 63M60 0 420 168M100 0 420 132M210 0V200" />
      </g>
      {/* the corner: top faces of both sticks, then the edges you can see */}
      <g className="edge">
        <path d="M210 92 330 44 368 62 210 128 52 62 90 44Z" />
        <path d="M210 128V156M52 62V86L210 156 368 86V62" />
        <path d="M210 92V128" />
      </g>
      <path className="spline" d="M198 134 222 134" />
    </svg>
  )
}
