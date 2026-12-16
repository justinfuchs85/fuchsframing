import React from 'react'

/** The logo: a mitered frame corner, with an ember spline across the joint. */
export function Mark({ size = 28, ink = '#1B2232', paper = '#F7F3EC' }: { size?: number; ink?: string; paper?: string }) {
  return (
    <svg className="mark" aria-hidden="true" width={size} height={size} viewBox="0 0 32 32">
      <polygon points="0,0 32,0 32,11 11,11" fill={ink} />
      <polygon points="0,0 11,11 11,32 0,32" fill={ink} />
      <line x1="0.5" y1="0.5" x2="11" y2="11" stroke={paper} strokeWidth="1.2" />
      <line x1="1.8" y1="10.2" x2="10.2" y2="1.8" stroke="#E8724A" strokeWidth="3.6" />
    </svg>
  )
}

/** A dimension line with end ticks and a measurement in the middle. */
export function Dim({ children, v = false, className = '' }: { children: React.ReactNode; v?: boolean; className?: string }) {
  return (
    <div className={`dim ${v ? 'dim-v' : 'dim-h'} ${className}`} aria-hidden="true">
      <span>{children}</span>
    </div>
  )
}

const FOX =
  'M10.5 1.7 0 37.7l10.1 7.8 39.3-31.3 6.1 21.2-23.1 17.8-10.8-7.7-5.6 4.5 15.9 12.2L64 37.8 53.6 1.7 9.9 36.5l-1.4-1.1 6.2-21.3 6 4.7 5.7-4.4Z'

export function LabsSignature() {
  return (
    <span className="labs-sig">
      <svg aria-hidden="true" width="16" height="15" viewBox="0 0 64 60">
        <path d={FOX} fill="#E8724A" />
      </svg>
      Made by Fuchs Labs
    </span>
  )
}
