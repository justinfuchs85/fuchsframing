import type { Media } from '@/payload-types'

export function imageUrl(m: number | Media | null | undefined, size?: 'thumb' | 'card' | 'large'): string | null {
  if (!m || typeof m !== 'object') return null
  return (size && m.sizes?.[size]?.url) || m.url || null
}

/** Pixel size of the original photo, for the dimension-line labels. */
export function imageDims(m: number | Media | null | undefined): { w: number; h: number } | null {
  if (!m || typeof m !== 'object') return null
  const w = Number(m.width), h = Number(m.height)
  return w && h ? { w, h } : null
}
export const px = (n: number) => `${n.toLocaleString('en-US')} px`
