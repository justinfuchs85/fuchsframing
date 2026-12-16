// One source of truth for what a customer is agreeing to pay for. Used by the
// quote review page and by the Stripe payment link, so they always match.

export const FRAME_TYPES = [
  { label: 'Picture frame', value: 'picture' },
  { label: 'Canvas float frame', value: 'float' },
  { label: 'Album frame', value: 'album' },
  { label: 'Shadow box', value: 'shadowbox' },
  { label: 'Other', value: 'other' },
]

export const ARTWORK_TYPES = [
  { label: 'Print or photo', value: 'print' },
  { label: 'Canvas', value: 'canvas' },
  { label: 'Original on paper', value: 'paper' },
  { label: 'Object / memorabilia', value: 'object' },
  { label: 'Not sure', value: 'unsure' },
]

const WOOD_LABELS: Record<string, string> = {
  walnut: 'Walnut',
  cherry: 'Cherry',
  oak: 'Red Oak',
  maple: 'Maple',
  other: 'Mixed / other',
  help: 'Help me choose',
}

const label = (list: { label: string; value: string }[], v?: string | null) => list.find((o) => o.value === v)?.label || v || ''

export function formatDay(v?: string | null) {
  if (!v) return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return v
  // Payload stores day-only dates at noon UTC, so this lands on the right day in Michigan.
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Detroit' })
}

type Q = {
  name?: string | null
  quoteTitle?: string | null
  quoteDetails?: string | null
  frameType?: string | null
  finalSize?: string | null
  artworkSize?: string | null
  quotedWood?: string | null
  woodPreference?: string | null
  artworkType?: string | null
  neededBy?: string | null
  readyBy?: string | null
  pickup?: boolean | null
  message?: string | null
}

export type SummaryRow = { label: string; value: string }

/** The rows a customer checks before paying. Empty values are left out. */
export function quoteSummary(q: Q): SummaryRow[] {
  const rows: SummaryRow[] = [
    { label: 'Frame', value: label(FRAME_TYPES, q.frameType) },
    { label: 'Wood', value: WOOD_LABELS[q.quotedWood || ''] || WOOD_LABELS[q.woodPreference || ''] || '' },
    { label: 'Size', value: q.finalSize || q.artworkSize || '' },
    { label: 'What we are framing', value: label(ARTWORK_TYPES, q.artworkType) },
    { label: 'You asked for it by', value: q.neededBy || '' },
    { label: q.pickup ? 'Ready for pickup by' : 'Ships by', value: formatDay(q.readyBy) },
    { label: 'Delivery', value: q.pickup ? 'Local pickup in Grand Rapids' : 'Shipped to the address you enter at checkout' },
  ]
  return rows.filter((r) => r.value)
}

/** One compact line per row, for Stripe's text fields. */
export function quoteSummaryText(q: Q, max = 1200) {
  const lines = quoteSummary(q).map((r) => `${r.label}: ${r.value}`)
  if (q.message) lines.push(`Your notes: ${q.message.replace(/\s+/g, ' ').trim()}`)
  if (q.quoteDetails) lines.push(`Details: ${q.quoteDetails.replace(/\s+/g, ' ').trim()}`)
  const text = lines.join(' · ')
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}
