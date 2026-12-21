// Frame records: the permanent page behind the NFC tag on the back of each frame.
import { calc, floatFromQuote, isWood, matFromQuote, parseSize, woodOf } from './cutlist'
import { inches, WOOD_TONES } from './format'
import { FRAME_TYPES } from './quoteSummary'
import type { Frame, Media } from '@/payload-types'

/** 142 → "0142". Printed on labels and used in the tag's web address, so don't change the format. */
export const frameNo = (n: number | string) => String(n).padStart(4, '0')
export const framePath = (n: number | string) => `/f/${frameNo(n)}`

/** "0142" or "142" → 142. Anything else is null. */
export const parseFrameNo = (s?: string | null) => (s && /^\d{1,7}$/.test(s) && +s > 0 ? +s : null)

type FrameLike = {
  wood?: string | null
  frameType?: string | null
  openingWidth?: number | null
  openingHeight?: number | null
}

/** "Walnut picture frame", or whatever we know. */
export function frameName(f: FrameLike) {
  const wood = f.wood && f.wood !== 'other' ? WOOD_TONES[f.wood]?.label : f.wood === 'other' ? 'Mixed wood' : ''
  const type = (f.frameType && f.frameType !== 'other' && FRAME_TYPES.find((t) => t.value === f.frameType)?.label) || 'Frame'
  return wood ? `${wood} ${type.toLowerCase()}` : type
}

export const sizeLabel = (w?: number | null, h?: number | null) => (w && h ? `${inches(w)} × ${inches(h)} in` : '')

/** Specs from the quote this frame was built for. The outside size is worked out, not measured. */
export function specsFromQuote(q: Record<string, any>) {
  const woodRaw = q.quotedWood || (q.woodPreference === 'help' ? null : q.woodPreference)
  const wood = isWood(woodRaw) ? woodRaw : null
  const frameType = q.frameType || 'picture'
  const isFloat = frameType === 'float'
  const size = parseSize(q.finalSize || q.artworkSize)
  const base = { wood: woodRaw || undefined, frameType, splineWood: wood ? woodOf(wood).spline : undefined }
  // The cut-list math only covers picture and float frames.
  if (!size || !(isFloat || frameType === 'picture')) return { ...base, openingWidth: size?.[0], openingHeight: size?.[1] }

  const face = +(q.faceWidth || 1.5)
  const { mat, fit } = matFromQuote(q)
  const c = calc(size[0], size[1], face, mat, wood || 'walnut', fit, floatFromQuote(q))
  const holds = isFloat ? c.art : c.fits
  return {
    ...base,
    openingWidth: holds[0],
    openingHeight: holds[1],
    artWidth: c.matOpening ? c.art[0] : undefined,
    artHeight: c.matOpening ? c.art[1] : undefined,
    canvasDepth: isFloat ? q.canvasDepth || undefined : undefined,
    outsideWidth: c.outside[0],
    outsideHeight: c.outside[1],
    faceWidth: c.face,
  }
}

/** Specs from the shop listing this frame was sold as. */
export function specsFromProduct(p: Record<string, any>) {
  const size = parseSize(p.size)
  return {
    wood: p.wood || undefined,
    frameType: p.collection === 'float' || p.collection === 'album' ? p.collection : 'picture',
    openingWidth: size?.[0],
    openingHeight: size?.[1],
    outsideWidth: p.outsideWidth || undefined,
    outsideHeight: p.outsideHeight || undefined,
    faceWidth: p.faceWidth || undefined,
  }
}

/** What the public page shows. */
export type PublicFrame = Pick<
  Frame,
  'wood' | 'splineWood' | 'frameType' | 'finish' | 'story' | 'photos' | 'dateMade' | 'openingWidth' | 'openingHeight' | 'canvasDepth' | 'artWidth' | 'artHeight' | 'outsideWidth' | 'outsideHeight' | 'faceWidth'
>

const samplePhoto = (url: string, alt: string) => ({ image: { url, alt } as Media })

/** The made-up frame at /f/sample. Lives in code so it never uses up a frame number. */
export const SAMPLE_FRAME: PublicFrame = {
  wood: 'cherry',
  splineWood: 'walnut',
  frameType: 'picture',
  finish: 'Hand-rubbed oil',
  // 11 x 14 art, 2 in mat, 1 in face, run through the cut-list math
  artWidth: 11,
  artHeight: 14,
  openingWidth: 14.75,
  openingHeight: 17.75,
  outsideWidth: 16.25,
  outsideHeight: 19.25,
  faceWidth: 1,
  story: 'Every frame gets a few lines here: where the board came from, a knot worth keeping, or what it was built to hold.',
  photos: [
    samplePhoto('/img/miter-closeup.jpg', 'Cherry frame corners with walnut splines'),
    samplePhoto('/img/stack-splines.jpg', 'A stack of cherry frames, each corner held with a walnut spline'),
  ],
}
