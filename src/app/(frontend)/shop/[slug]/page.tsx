import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { payloadClient } from '@/lib/payload'
import { imageDims, imageUrl, px } from '@/lib/media'
import { Dim } from '../../components/Drawing'
import { fmtSize, inches, money, partNo, WOOD_TONES } from '@/lib/format'
import { FrameArt } from '../../components/FrameArt'
import { AddToCart } from '../../components/AddToCart'
import { ProductCard } from '../../components/ProductCard'
import { Reveal } from '../../components/Reveal'

export const revalidate = 60

const WOOD_NOTES: Record<string, string> = {
  walnut: 'Black walnut from a Michigan sawmill. Expect color variation, including some pale sapwood. It mellows slightly over time.',
  cherry: 'Cherry darkens noticeably in the first months of light exposure, from pinkish tan to a deep red-brown.',
  oak: 'Red oak has open, pronounced grain and a warm honey tone.',
  maple: 'Hard maple is pale, dense and smooth, with an occasional ripple in the grain.',
  other: 'A mix of species, chosen for contrast.',
}

async function getProduct(slug: string) {
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return docs[0]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug)
  if (!p) return {}
  const img = imageUrl(p.images?.[0]?.image, 'large')
  return { title: p.title, description: p.summary || undefined, openGraph: img ? { images: [img] } : undefined }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = await getProduct(slug)
  if (!p) notFound()

  const payload = await payloadClient()
  const settings = await payload.findGlobal({ slug: 'settings' }).catch(() => null)
  const more = await payload.find({ collection: 'products', where: { and: [{ id: { not_equals: p.id } }, { wood: { equals: p.wood } }] }, limit: 3, depth: 1 })

  const images = (p.images || []).map((i) => i.image).filter(Boolean)
  const soldOut = p.availability === 'in-stock' && (p.stock ?? 0) <= 0
  const quoteOnly = p.availability === 'quote'
  const wood = WOOD_TONES[p.wood]
  const ratio = p.collection === 'album' ? '1 / 1' : p.collection === 'float' ? '4 / 3' : '4 / 5'
  const server = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const ow = Number(p.outsideWidth) || 0
  const oh = Number(p.outsideHeight) || 0
  const pxDims = imageDims(images[0])
  const dims = ow && oh ? { w: `${inches(ow)} in outside`, h: `${inches(oh)} in` } : pxDims ? { w: px(pxDims.w), h: px(pxDims.h) } : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    description: p.summary,
    image: images.map((m) => imageUrl(m, 'large')).filter(Boolean),
    material: wood?.label,
    brand: { '@type': 'Brand', name: 'Fuchs Framing' },
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: 'USD',
      url: `${server}/shop/${p.slug}`,
      availability: soldOut ? 'https://schema.org/SoldOut' : p.availability === 'in-stock' ? 'https://schema.org/InStock' : 'https://schema.org/MadeToOrder',
    },
  }

  return (
    <div className="page-top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/shop">Shop</Link> <span aria-hidden>/</span> <Link href={`/shop?wood=${p.wood}`}>{wood?.label}</Link> <span aria-hidden>/</span> <span>{partNo(p.id)}</span>
        </nav>
        <div className="pdp">
          <div className="pdp-gallery">
            {images.length ? (
              <>
                <div className={`pdp-lead${dims ? ' has-dims' : ''}`}>
                  {dims ? <Dim v>{dims.h}</Dim> : null}
                  <div className="photo marked">
                    <span className="part-tag">{partNo(p.id)}</span>
                    <img src={imageUrl(images[0], 'large') || ''} alt={(typeof images[0] === 'object' && images[0]?.alt) || p.title} />
                  </div>
                  {dims ? <Dim>{dims.w}</Dim> : null}
                </div>
                {images.length > 1 ? (
                  <div className="pdp-thumbs">
                    {images.slice(1).map((m, i) => (
                      <div className="photo" key={i}>
                        <img src={imageUrl(m, 'large') || ''} alt={(typeof m === 'object' && m?.alt) || p.title} loading="lazy" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="pdp-placeholder">
                <FrameArt wood={p.wood} ratio={ratio} thickness={p.collection === 'float' ? 'thin' : 'wide'} mat={p.collection !== 'float'} />
              </div>
            )}
          </div>
          <div className="pdp-info">
            <h1>{p.title}</h1>
            <p className="price pdp-price">
              {p.priceIsFrom ? <span className="from">From </span> : null}
              {money(p.price)}
              {p.compareAtPrice ? <s>{money(p.compareAtPrice)}</s> : null}
            </p>
            {p.summary ? <p className="lede">{p.summary}</p> : null}

            <dl className="specs">
              <div><dt>Wood</dt><dd>{wood?.label}</dd></div>
              {p.size ? <div><dt>Opening</dt><dd>{fmtSize(p.size)}</dd></div> : null}
              {ow && oh ? <div><dt>Outside</dt><dd>{inches(ow)} × {inches(oh)} in</dd></div> : null}
              {Number(p.faceWidth) ? <div><dt>Face width</dt><dd>{inches(Number(p.faceWidth))} in</dd></div> : null}
              <div>
                <dt>Availability</dt>
                <dd>
                  {soldOut ? 'Sold out' : p.availability === 'in-stock' ? `Ready to ship${(p.stock ?? 0) === 1 ? ' (one available)' : ''}` : p.availability === 'made-to-order' ? p.leadTime || 'Made to order' : 'Built to your size'}
                </dd>
              </div>
              {(p.details || []).map((d, i) => (
                <div key={i}><dt>{d.label}</dt><dd>{d.value}</dd></div>
              ))}
            </dl>

            {quoteOnly ? (
              <Link href={`/custom-framing?product=${p.slug}`} className="btn btn-block">Request a quote</Link>
            ) : settings?.shopClosed ? (
              <p className="notice">The shop is closed for orders at the moment. Custom quotes are still open.</p>
            ) : (
              <AddToCart
                disabled={soldOut}
                maxQty={p.availability === 'in-stock' ? p.stock ?? 1 : undefined}
                item={{ id: p.id, slug: p.slug!, title: p.title, price: p.price, wood: p.wood, image: imageUrl(p.images?.[0]?.image, 'thumb') || undefined }}
              />
            )}
            {soldOut ? (
              <p className="small muted">
                Want one like it? <Link className="text-link" href={`/custom-framing?product=${p.slug}`}>Ask for a custom build.</Link>
              </p>
            ) : null}

            {p.description ? (
              <div className="prose">
                <RichText data={p.description} />
              </div>
            ) : null}
            <div className="wood-note">
              <div className={`board swatch-${p.wood}`} aria-hidden />
              <p>{WOOD_NOTES[p.wood]}</p>
            </div>
            <p className="small muted">
              Free local pickup in Grand Rapids{settings?.shippingRate ? `, or ${money(settings.shippingRate)} flat shipping in the US` : ''}.
            </p>
          </div>
        </div>

        {more.docs.length ? (
          <section className="section">
            <Reveal className="section-head">
              <h2>More in {wood?.label.toLowerCase()}</h2>
            </Reveal>
            <div className="product-grid three">
              {more.docs.map((m, i) => (
                <ProductCard key={m.id} p={m} i={i + 1} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
