import Link from 'next/link'
import { FrameArt } from './FrameArt'
import { fmtSize, money, partNo, WOOD_TONES } from '@/lib/format'
import { imageUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

const RATIOS: Record<string, string> = { album: '1 / 1', float: '4 / 3', picture: '4 / 5', irregular: '4 / 5' }

export function status(p: Product) {
  const soldOut = p.availability === 'in-stock' && (p.stock ?? 0) <= 0
  const label = soldOut ? 'Sold out' : p.availability === 'made-to-order' ? 'Made to order' : p.availability === 'quote' ? 'Quote' : 'Ready to ship'
  return { soldOut, label }
}

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const src = imageUrl(p.images?.[0]?.image, 'card')
  const { soldOut, label } = status(p)
  const size = p.size && !/custom/i.test(p.size) ? fmtSize(p.size) : 'Built to fit'
  return (
    <Link href={`/shop/${p.slug}`} className={`product-card${soldOut ? ' is-sold' : ''}`}>
      <div className="product-card-media">
        <span className="part-tag">{partNo(p.id)}</span>
        <FrameArt wood={p.wood} src={src} alt={p.title} ratio={RATIOS[p.collection] || '4 / 5'} variant={i} thickness={p.collection === 'float' ? 'thin' : 'medium'} mat={p.collection !== 'float'} />
      </div>
      <div className="product-card-body">
        <h3>{p.title}</h3>
        <dl className="spec">
          <div><dt>Wood</dt><dd>{WOOD_TONES[p.wood]?.label}</dd></div>
          <div><dt>Opening</dt><dd>{size}</dd></div>
          <div><dt>Status</dt><dd>{label}</dd></div>
          <div className="spec-price">
            <dt>Price</dt>
            <dd>
              {p.priceIsFrom ? 'from ' : ''}
              {money(p.price)}
              {p.compareAtPrice ? <s className="muted"> {money(p.compareAtPrice)}</s> : null}
            </dd>
          </div>
        </dl>
      </div>
    </Link>
  )
}
