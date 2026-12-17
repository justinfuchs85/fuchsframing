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

export type Calc = {
  wood: WoodKey
  art: [number, number]
  face: number
  mat: number
  matOpening: [number, number] | null
  fits: [number, number] // what sits in the rabbet: the art, or the mat around it
  sight: [number, number]
  outside: [number, number]
}

export function calc(w: number, h: number, face: number, mat: number, wood: WoodKey): Calc {
  const matOpening: [number, number] | null = mat ? [w - 2 * MAT_OVERLAP, h - 2 * MAT_OVERLAP] : null
  const fits: [number, number] = matOpening ? [matOpening[0] + 2 * mat, matOpening[1] + 2 * mat] : [w, h]
  const sight: [number, number] = [fits[0] - 2 * RABBET, fits[1] - 2 * RABBET]
  const outside: [number, number] = [sight[0] + 2 * face, sight[1] + 2 * face]
  return { wood, art: [w, h], face, mat, matOpening, fits, sight, outside }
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
