import Link from 'next/link'
import { FrameArt } from './FrameArt'
import { money, WOOD_TONES } from '@/lib/format'
import { imageUrl } from '@/lib/media'
import type { Product } from '@/payload-types'

const RATIOS: Record<string, string> = { album: '1 / 1', float: '4 / 3', picture: '4 / 5', irregular: '4 / 5' }

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const first = p.images?.[0]?.image
  const src = imageUrl(first, 'card')
  const soldOut = p.availability === 'in-stock' && (p.stock ?? 0) <= 0
  const tag =
    soldOut ? 'Sold out' : p.availability === 'made-to-order' ? 'Made to order' : p.availability === 'quote' ? 'Built to your size' : 'Ready to ship'
  return (
    <Link href={`/shop/${p.slug}`} className={`product-card${soldOut ? ' is-sold' : ''}`}>
      <div className="product-card-media">
        <FrameArt wood={p.wood} src={src} alt={p.title} ratio={RATIOS[p.collection] || '4 / 5'} variant={i} thickness={p.collection === 'float' ? 'thin' : 'medium'} mat={p.collection !== 'float'} />
      </div>
      <div className="product-card-body">
        <h3>{p.title}</h3>
        <p className="product-meta">
          <span>{WOOD_TONES[p.wood]?.label}</span>
          {p.size ? <span>{p.size}</span> : null}
          <span>{tag}</span>
        </p>
        <p className="price">
          {p.priceIsFrom ? <span className="from">From </span> : null}
          {money(p.price)}
          {p.compareAtPrice ? <s>{money(p.compareAtPrice)}</s> : null}
        </p>
      </div>
    </Link>
  )
}
