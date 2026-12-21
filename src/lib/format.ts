export const money = (n?: number | null) =>
  n == null ? '' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0 })

export const WOOD_TONES: Record<string, { label: string; light: string; mid: string; dark: string }> = {
  walnut: { label: 'Walnut', light: '#8a6248', mid: '#5e3f2c', dark: '#3b271b' },
  cherry: { label: 'Cherry', light: '#c27a53', mid: '#9b5434', dark: '#6b3620' },
  oak: { label: 'Red Oak', light: '#d8b07f', mid: '#b88a58', dark: '#8a6239' },
  maple: { label: 'Maple', light: '#efdcbc', mid: '#dcc297', dark: '#b89b6c' },
  other: { label: 'Mixed', light: '#bfa07c', mid: '#94744f', dark: '#62492f' },
}

/** What to expect from each wood, on product and frame pages. */
export const WOOD_NOTES: Record<string, string> = {
  walnut: 'Black walnut from a Michigan sawmill. Expect color variation, including some pale sapwood. It mellows slightly over time.',
  cherry: 'Cherry darkens noticeably in the first months of light exposure, from pinkish tan to a deep red-brown.',
  oak: 'Red oak has open, pronounced grain and a warm honey tone.',
  maple: 'Hard maple is pale, dense and smooth, with an occasional ripple in the grain.',
  other: 'A mix of species, chosen for contrast.',
}

const FRACTIONS: Record<string, string> = { '125': '⅛', '25': '¼', '375': '⅜', '5': '½', '625': '⅝', '75': '¾', '875': '⅞' }
const inch = (n: string) => {
  const [whole, dec] = n.split('.')
  return dec && FRACTIONS[dec] ? `${whole}${FRACTIONS[dec]}` : n
}
/** "8x10" → "8 × 10 in", "12.375x12.375" → "12⅜ × 12⅜ in". Anything else passes through. */
export const fmtSize = (s?: string | null) => {
  if (!s) return ''
  const m = s.trim().match(/^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:in|")?$/i)
  return m ? `${inch(m[1])} × ${inch(m[2])} in` : s
}
/** A stable part number for the shop-drawing labels. */
export const partNo = (id: number | string) => `No. ${String(id).padStart(3, '0')}`

/** 13.5 → "13½", rounded to the nearest eighth. */
export const inches = (n: number) => {
  const eighths = Math.round(n * 8)
  const whole = Math.floor(eighths / 8)
  const rest = eighths % 8
  const frac = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'][rest]
  return whole ? `${whole}${frac}` : frac || '0'
}
