import { WOOD_TONES } from '@/lib/format'

type Props = {
  wood?: string | null
  src?: string | null
  alt?: string
  ratio?: string // CSS aspect-ratio of the artwork opening, e.g. "4 / 5"
  variant?: number
  mat?: boolean
  thickness?: 'thin' | 'medium' | 'wide'
  className?: string
}

/**
 * A frame drawn in CSS. Shows a product photo when there is one; otherwise draws the
 * frame in the right wood tone around a soft painted placeholder, so the shop
 * still looks finished before photos are uploaded.
 */
export function FrameArt({ wood = 'walnut', src, alt = '', ratio = '4 / 5', variant = 0, mat = true, thickness = 'medium', className = '' }: Props) {
  if (src) {
    return (
      <div className={`photo ${className}`}>
        <img src={src} alt={alt} loading="lazy" />
      </div>
    )
  }
  const t = WOOD_TONES[wood || 'walnut'] || WOOD_TONES.walnut
  const style = { '--w-light': t.light, '--w-mid': t.mid, '--w-dark': t.dark } as React.CSSProperties
  return (
    <div className={`frame frame-${thickness} ${className}`} style={style} role="img" aria-label={alt || `${t.label} frame`}>
      <div className={mat ? 'frame-mat' : 'frame-mat no-mat'}>
        <div className={`frame-art art-${variant % 6}`} style={{ aspectRatio: ratio }} />
      </div>
    </div>
  )
}
