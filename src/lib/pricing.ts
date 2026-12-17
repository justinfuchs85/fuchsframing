import { calc, parseSize, type MatFit } from './cutlist'
// Frame pricing: real material cost + your time + fees + a profit margin, checked against the market.
// Pure functions, shared by the admin calculator and the quote/product price checks.

export type WoodKey = 'walnut' | 'cherry' | 'oak' | 'maple'
export const WOOD_LABELS: Record<WoodKey, string> = { walnut: 'Walnut', cherry: 'Cherry', oak: 'Red Oak', maple: 'Maple' }

export type Rates = {
  lumber: Record<WoodKey, number> // $ per board foot
  wastePct: number // milling, defects and miter offcuts, % over net
  stockThickness: number // nominal thickness used for board feet (4/4 = 1)
  ripAllowance: number // extra width per strip for the rip and jointing, in
  splineCost: number // per frame
  glazingPerSqIn: number
  matPerSqIn: number
  backingPerSqIn: number
  hardwarePerFrame: number
  finishPerFrame: number
  overheadPerFrame: number
  packagingPerShipment: number
  hourlyRate: number
  setupHours: number // per batch: milling setup, saw setup, cleanup
  hoursPerFrame: number // per frame regardless of size: glue-up, sanding, finish coats, fitting
  hoursPerFoot: number // per foot of outside perimeter
  matHours: number // cutting one mat
  stripePct: number // % of the sale
  stripeFixed: number // $ per sale
  profitPct: number // % on top of materials + your pay
  roundTo: number // round the price up to this
  marketLowPerUI: number // what comparable handmade frames sell for, $ per united inch (art width + height)
  marketHighPerUI: number
}

export const RABBET = 0.25
export const MAT_OVERLAP = 0.125

export type PriceInput = {
  w: number // art width, in
  h: number // art height, in
  face: number // face width, in
  mat: number // mat border, in (0 = none)
  fit?: MatFit | null // custom mat sized to this frame size; overrides mat
  float?: { depth?: number | null } | null // canvas float frame: no glazing, mat or backing
  wood: WoodKey
  ship: boolean
  batch: number // frames made together (1 = custom one-off)
}

export type PriceResult = {
  outside: [number, number]
  fits: [number, number]
  boardFeet: number
  lines: { label: string; amount: number; note?: string }[]
  materials: number
  hours: number
  labor: number
  price: number
  fees: number
  profit: number
  perHour: number // what you actually make per hour after materials and fees
  unitedInches: number
  market: { low: number; high: number; position: 'below' | 'within' | 'above' }
}

const n = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v) ? +v : d)

/** Normalize whatever the admin form or the API hands us. Missing values fall back to the defaults. */
export function toRates(raw: any): Rates {
  const d = DEFAULT_RATES
  const l = raw?.lumber || {}
  return {
    lumber: { walnut: n(l.walnut, d.lumber.walnut), cherry: n(l.cherry, d.lumber.cherry), oak: n(l.oak, d.lumber.oak), maple: n(l.maple, d.lumber.maple) },
    ...Object.fromEntries(Object.keys(d).filter((k) => k !== 'lumber').map((k) => [k, n(raw?.[k], (d as any)[k])])),
  } as Rates
}

export function priceFrame(input: PriceInput, r: Rates): PriceResult {
  const { w, h, face, wood, ship } = input
  const batch = Math.max(1, Math.round(input.batch || 1))
  // same geometry as the cut list, so the price and the work order never disagree
  const g = calc(w, h, face, input.mat, wood, input.fit, input.float)
  const { fits, outside } = g
  const mat = g.matOpening ? g.mat : 0

  // four pieces at their long points, ripped a little wide, plus waste
  const stickInches = 2 * (outside[0] + outside[1])
  // a float is milled from a bigger board: its thickness and width come from the canvas depth
  const [bt, bw] = g.float ? g.float.board : [r.stockThickness, face]
  const boardFeet = ((bt * (bw + r.ripAllowance) * stickInches) / 144) * (1 + r.wastePct / 100)
  const area = fits[0] * fits[1]

  const lines = [
    { label: `${WOOD_LABELS[wood]}, ${boardFeet.toFixed(2)} bf`, amount: boardFeet * r.lumber[wood], note: `at $${r.lumber[wood].toFixed(2)}/bf with ${r.wastePct}% waste` },
    { label: 'Splines', amount: r.splineCost },
    ...(g.float
      ? []
      : [
          { label: 'Glazing', amount: area * r.glazingPerSqIn, note: `${Math.round(area)} sq in` },
          ...(mat ? [{ label: 'Mat', amount: area * r.matPerSqIn }] : []),
          { label: 'Backing', amount: area * r.backingPerSqIn },
        ]),
    { label: 'Hardware', amount: r.hardwarePerFrame },
    { label: 'Finish, glue, sandpaper', amount: r.finishPerFrame },
    { label: 'Shop overhead', amount: r.overheadPerFrame, note: 'blades, bits, power' },
    ...(ship ? [{ label: 'Box and packing', amount: r.packagingPerShipment, note: 'postage is charged separately' }] : []),
  ]
  const materials = lines.reduce((s, l) => s + l.amount, 0)

  const hours = r.setupHours / batch + r.hoursPerFrame + r.hoursPerFoot * ((2 * (outside[0] + outside[1])) / 12) + (mat ? r.matHours : 0)
  const labor = hours * r.hourlyRate

  const target = (materials + labor) * (1 + r.profitPct / 100)
  const gross = (target + r.stripeFixed) / (1 - r.stripePct / 100) // so the fee comes out of the customer's side
  const step = r.roundTo > 0 ? r.roundTo : 1
  const price = Math.ceil(gross / step) * step
  const fees = price * (r.stripePct / 100) + r.stripeFixed
  const profit = price - fees - materials - labor
  const perHour = hours > 0 ? (price - fees - materials) / hours : 0

  const unitedInches = w + h
  const low = unitedInches * r.marketLowPerUI
  const high = unitedInches * r.marketHighPerUI
  const position = price < low ? 'below' : price > high ? 'above' : 'within'

  return { outside, fits, boardFeet, lines, materials, hours, labor, price, fees, profit, perHour, unitedInches, market: { low, high, position } }
}

/** "8x10", "11 × 14", "12.375x12.375 in" → [w, h] */
export { parseSize }

export const STANDARD_SIZES: [number, number][] = [
  [5, 7],
  [8, 10],
  [11, 14],
  [12, 12],
  [16, 20],
  [18, 24],
]

// Defaults, from Dec 2026 research. Every one is editable in Admin → Shop → Pricing.
export const DEFAULT_RATES: Rates = {
  // Woodcraft "Woodshop" 3/4" x 6" x 36" boards (1.5 bf nominal): walnut $64.99, cherry $31.99, red oak $22.99, maple $28.99
  lumber: { walnut: 43.33, cherry: 21.33, oak: 15.33, maple: 19.33 },
  wastePct: 35,
  stockThickness: 1,
  ripAllowance: 0.25,
  splineCost: 0.5,
  glazingPerSqIn: 0.025, // 2 mm acrylic, estimate
  matPerSqIn: 0.0125, // 4-ply 32x40 sheet around $16
  backingPerSqIn: 0.0077, // 3/16" foam board, 25 sheets 32x40 around $245
  hardwarePerFrame: 1.5,
  finishPerFrame: 2.5,
  overheadPerFrame: 3,
  packagingPerShipment: 6,
  hourlyRate: 30,
  setupHours: 1,
  hoursPerFrame: 1,
  hoursPerFoot: 0.08,
  matHours: 0.25,
  stripePct: 2.9,
  stripeFixed: 0.3,
  profitPct: 15,
  roundTo: 5,
  // handmade solid-wood 11x14 frames on Etsy mostly sell for about $50 to $125 (25 united inches)
  marketLowPerUI: 2,
  marketHighPerUI: 5,
}
