// The frame geometry behind the cut list. Shared by the website's cut list and the printable work order.
import { inches } from './format'

// Shop numbers, all in inches. Change these if the shop changes.
export const THICK = 0.75 // stock thickness
export const RABBET = 0.25 // rabbet width: how far the frame laps over the edge of what it holds
export const RABBET_DEPTH = 0.375
export const MAT_OVERLAP = 0.125 // a mat window covers ⅛ in of the art on each side

// Splines are cut from a contrasting species.
export type WoodKey = 'walnut' | 'cherry' | 'oak' | 'maple'
export const WOODS: { key: WoodKey; label: string; tint: string; spline: WoodKey }[] = [
  { key: 'walnut', label: 'Walnut', tint: '#5c3c29', spline: 'maple' },
  { key: 'cherry', label: 'Cherry', tint: '#b26e46', spline: 'walnut' },
  { key: 'oak', label: 'Red Oak', tint: '#b88256', spline: 'walnut' },
  { key: 'maple', label: 'Maple', tint: '#e0be92', spline: 'walnut' },
]
export const woodOf = (k: WoodKey) => WOODS.find((w) => w.key === k)!
export const isWood = (k: unknown): k is WoodKey => WOODS.some((w) => w.key === k)

/**
 * A custom mat: the size the frame should hold (the outside of the mat), when it isn't the art plus a
 * standard border. Bottom weighting drops the window a little, which reads as centered on the wall.
 */
export type MatFit = { size: [number, number]; weight?: number }
export type Borders = { side: number; top: number; bottom: number }

export type Calc = {
  wood: WoodKey
  art: [number, number]
  face: number
  mat: number // side border, 0 = none. Kept for anything that only asks "is there a mat?"
  borders: Borders | null
  custom: boolean // sized to a frame size someone asked for, not a standard border
  matOpening: [number, number] | null
  fits: [number, number] // what sits in the rabbet: the art, or the mat around it
  sight: [number, number]
  outside: [number, number]
  /** Something a person needs to sort out before cutting. text is for the shop, public for the website. */
  problem: { kind: 'crop' | 'thin' | 'uneven'; text: string; public: string } | null
}

const MIN_BORDER = 0.75 // narrower than this a mat looks like a mistake, and it gets fragile to cut

export function calc(w: number, h: number, face: number, mat: number, wood: WoodKey, fit?: MatFit | null): Calc {
  let matOpening: [number, number] | null = null
  let fits: [number, number] = [w, h]
  let borders: Borders | null = null
  let problem: Calc['problem'] = null
  const custom = Boolean(fit && fit.size[0] > 0 && fit.size[1] > 0)

  if (custom) {
    const [fw, fh] = fit!.size
    const win: [number, number] = [w - 2 * MAT_OVERLAP, h - 2 * MAT_OVERLAP]
    const side = (fw - win[0]) / 2
    const vert = fh - win[1]
    const weight = Math.max(0, Math.min(fit!.weight || 0, vert))
    const top = (vert - weight) / 2
    fits = [fw, fh]
    if (side <= 0 || top <= 0) {
      // the frame is smaller than the art: no room for a mat, and the art gets cropped or trimmed
      problem = {
        kind: 'crop',
        text: `The ${x2([fw, fh])} frame size is smaller than the ${x2([w, h])} art. Something has to be cropped, trimmed or folded back. Get the customer's OK in writing.`,
        public: 'That frame size is smaller than your art, so the art would get cropped. Try a bigger frame size.',
      }
    } else {
      matOpening = win
      borders = { side, top, bottom: top + weight }
      if (side < MIN_BORDER || top < MIN_BORDER)
        problem = {
          kind: 'thin',
          text: `Mat border is only ${inches(Math.min(side, top))} in on the narrow side. It will look thin and be fragile to cut. Suggest a bigger frame size or no mat.`,
          public: 'That leaves a very thin mat. Try a bigger frame size, or no mat.',
        }
      else if (Math.abs(side - top) > 1.5)
        problem = {
          kind: 'uneven',
          text: `Borders are uneven: ${inches(side)} in on the sides, ${inches(top)} in at the top. The art and frame are different shapes. Check that's what the customer wants.`,
          public: 'The mat will be wider on some sides than others, because your art and the frame are different shapes. That can look good, it just won’t be even.',
        }
    }
  } else if (mat) {
    matOpening = [w - 2 * MAT_OVERLAP, h - 2 * MAT_OVERLAP]
    fits = [matOpening[0] + 2 * mat, matOpening[1] + 2 * mat]
    borders = { side: mat, top: mat, bottom: mat }
  }

  const sight: [number, number] = [fits[0] - 2 * RABBET, fits[1] - 2 * RABBET]
  const outside: [number, number] = [sight[0] + 2 * face, sight[1] + 2 * face]
  return { wood, art: [w, h], face, mat: borders?.side || 0, borders, custom, matOpening, fits, sight, outside, problem }
}

/** "2 in border" for a standard mat, or the three borders for a custom one. */
export function matLabel(c: Calc) {
  const b = c.borders
  if (!b || !c.matOpening) return c.custom ? 'None, art cropped to fit' : 'None'
  if (!c.custom) return `${inches(b.side)} in border, ${x2(c.matOpening)} window`
  const ends = b.top === b.bottom ? `${inches(b.top)} top and bottom` : `${inches(b.top)} top, ${inches(b.bottom)} bottom`
  return `Custom to fit ${x2(c.fits)}: ${inches(b.side)} sides, ${ends}. ${x2(c.matOpening)} window`
}

export const x2 = (a: [number, number]) => `${inches(a[0])} × ${inches(a[1])}`

/** The parts list for a frame, in the order you cut them. */
export function parts(c: Calc) {
  const wd = woodOf(c.wood)
  return [
    { id: 'A', name: 'Rails', stock: wd.label, qty: 2, size: `${inches(c.face)} × ${inches(THICK)} × ${inches(c.outside[0])}`, spline: false },
    { id: 'B', name: 'Stiles', stock: wd.label, qty: 2, size: `${inches(c.face)} × ${inches(THICK)} × ${inches(c.outside[1])}`, spline: false },
    { id: 'C', name: 'Splines', stock: woodOf(wd.spline).label, qty: 4, size: `⅛ × ${inches(THICK)} × ${inches(Math.min(1.5, c.face))}`, spline: true },
    { id: 'D', name: 'Glazing', stock: 'Acrylic', qty: 1, size: x2(c.fits), spline: false },
    ...(c.matOpening ? [{ id: 'E', name: `Mat, ${x2(c.matOpening)} window`, stock: '4-ply', qty: 1, size: x2(c.fits), spline: false }] : []),
    { id: c.matOpening ? 'F' : 'E', name: 'Backing board', stock: 'Foam board', qty: 1, size: x2(c.fits), spline: false },
  ]
}

/** "16x20", "16 x 20 in", "16 by 20" → [16, 20]. */
export function parseSize(s?: string | null): [number, number] | null {
  const m = String(s || '').match(/(\d+(?:\.\d+)?)\s*(?:"|in)?\s*[x×by]+\s*(\d+(?:\.\d+)?)/i)
  return m ? [+m[1], +m[2]] : null
}

/**
 * The mat a quote asks for. Standard unless someone set it to custom; a custom mat with no frame size
 * of your own falls back to the frame size the customer typed.
 */
export function matFromQuote(q: { matBorder?: string | null; matFrameSize?: string | null; matWeight?: string | null; frameSize?: string | null } | null | undefined): { mat: number; fit: MatFit | null } {
  if (q?.matBorder === 'custom') {
    const size = parseSize(q.matFrameSize) || parseSize(q.frameSize)
    return { mat: 0, fit: size ? { size, weight: +(q.matWeight || 0) || 0 } : null }
  }
  return { mat: +(q?.matBorder || 0) || 0, fit: null }
}

/** Common ready-made frame sizes, for suggesting a frame to fit. */
export const FRAME_SIZES: [number, number][] = [[5, 7], [8, 10], [11, 14], [12, 16], [16, 20], [18, 24], [20, 24], [24, 30], [24, 36], [30, 40]]

/** The smallest common frame size with room for at least a 1½ in mat, turned to match the art. */
export function suggestFrame(w: number, h: number): [number, number] {
  const tall = h >= w
  const [a, b] = tall ? [w, h] : [h, w]
  const hit = FRAME_SIZES.find(([x, y]) => x >= a + 3 && y >= b + 3)
  const [x, y] = hit || [Math.ceil(a + 4), Math.ceil(b + 4)]
  return tall ? [x, y] : [y, x]
}
