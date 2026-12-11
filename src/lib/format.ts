export const money = (n?: number | null) =>
  n == null ? '' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0 })

export const WOOD_TONES: Record<string, { label: string; light: string; mid: string; dark: string }> = {
  walnut: { label: 'Walnut', light: '#8a6248', mid: '#5e3f2c', dark: '#3b271b' },
  cherry: { label: 'Cherry', light: '#c27a53', mid: '#9b5434', dark: '#6b3620' },
  oak: { label: 'Red Oak', light: '#d8b07f', mid: '#b88a58', dark: '#8a6239' },
  maple: { label: 'Maple', light: '#efdcbc', mid: '#dcc297', dark: '#b89b6c' },
  other: { label: 'Mixed', light: '#bfa07c', mid: '#94744f', dark: '#62492f' },
}
