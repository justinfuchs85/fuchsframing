import Link from 'next/link'
import { FrameArt } from './FrameArt'
import { fmtSize, money, partNo, WOOD_TONES } from '@/lib/format'
import { imageUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

const RATIOS: Record<string, string> = { album: '1 / 1', float: '4 / 3', picture: '4 / 5', irregular: '4 / 5' }

export function status(p: Product) {
  const soldOut = p.availability === 'in-stock' && (p.stock ?? 0) <= 0
  const label = soldOut ? 'Sold out' : p.availability === 'made-to-order' ? 'Made to order' : p.availability === 'quote' ? 'Made to measure' : 'Ready to ship'
  return { soldOut, label }
}

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const src = imageUrl(p.images?.[0]?.image, 'card')
  const { soldOut, label } = status(p)
  const woodLabel = WOOD_TONES[p.wood]?.label || ''
  const hasSize = p.size && !/custom/i.test(p.size)
  // Skip facts the title already states, e.g. "Rustic 11x14 Walnut Picture Frame".
  const t = p.title.toLowerCase().replace(/\s/g, '')
  const showWood = woodLabel && !t.includes(woodLabel.toLowerCase().replace(/\s|red/g, ''))
  const showSize = !hasSize || !t.includes(p.size!.toLowerCase().replace(/\s/g, ''))
  return (
    <Link href={`/shop/${p.slug}`} className={`product-card${soldOut ? ' is-sold' : ''}`}>
      <div className="product-card-media">
        <span className="part-tag">{partNo(p.id)}</span>
        <FrameArt wood={p.wood} src={src} alt={p.title} ratio={RATIOS[p.collection] || '4 / 5'} variant={i} thickness={p.collection === 'float' ? 'thin' : 'medium'} mat={p.collection !== 'float'} />
      </div>
      <div className="product-card-body">
        <h3>{p.title}</h3>
        <p className="card-price">
          {p.priceIsFrom ? <span className="from">from </span> : null}
          {money(p.price)}
          {p.compareAtPrice ? <s>{money(p.compareAtPrice)}</s> : null}
        </p>
        <dl className="spec">
          {showWood ? <div><dt>Wood</dt><dd>{woodLabel}</dd></div> : null}
          {showSize ? <div><dt>Opening</dt><dd>{hasSize ? fmtSize(p.size) : 'Built to fit'}</dd></div> : null}
          <div><dt>Status</dt><dd>{label}</dd></div>
        </dl>
      </div>
    </Link>
  )
}
