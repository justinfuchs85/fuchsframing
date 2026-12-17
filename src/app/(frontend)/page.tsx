import Link from 'next/link'
import { payloadClient } from '@/lib/payload'
import { imageDims, imageUrl, px } from '@/lib/media'
import { Dim } from './components/Drawing'
import { money } from '@/lib/format'
import { FrameArt } from './components/FrameArt'
import { ProductCard } from './components/ProductCard'
import { Reveal } from './components/Reveal'
import { CutListTool } from './components/CutList'
import { parseSize, type BenchItem } from '@/lib/cutlist'

export const revalidate = 60

const WOODS = [
  { key: 'walnut', code: 'WAL', name: 'Walnut', note: 'Dark chocolate with streaks of cream sapwood. The most asked-for.' },
  { key: 'cherry', code: 'CHY', name: 'Cherry', note: 'Starts pinkish tan and deepens to warm red-brown over a year in the light.' },
  { key: 'oak', code: 'ROK', name: 'Red Oak', note: 'Open, bold grain and a honey color. Sturdy and a little rustic.' },
  { key: 'maple', code: 'MPL', name: 'Maple', note: 'Pale and quiet with a tight grain. Lets bright art do the talking.' },
]

const DEFAULT_PROCESS = [
  { title: 'Rough lumber', body: 'Boards from a local sawmill, mostly walnut, cherry and red oak. Some still have bark on them.' },
  { title: 'Milled and mitered', body: 'Planed, ripped to width, cut at 45° and glued with splined corners.' },
  { title: 'Sanded and oiled', body: 'A hand-rubbed oil finish brings out the grain. Small saw marks sometimes stay, on purpose.' },
  { title: 'Ready for your wall', body: 'Glazing, backing and hanging hardware go in. It ships, or waits for pickup.' },
]

export default async function Home() {
  const payload = await payloadClient()
  const [home, featured, settings, listed] = await Promise.all([
    payload.findGlobal({ slug: 'home-page', depth: 1 }).catch(() => null),
    payload.find({ collection: 'products', where: { featured: { equals: true } }, sort: 'sortOrder', limit: 4, depth: 1 }),
    payload.findGlobal({ slug: 'settings' }).catch(() => null),
    payload.find({ collection: 'products', where: { availability: { in: ['in-stock', 'made-to-order'] } }, limit: 200, depth: 1 }).catch(() => null),
  ])
  // frames someone can buy today, so the cut list can say "this one's already made"
  const bench: BenchItem[] = (listed?.docs || []).flatMap((p) => {
    const size = parseSize(p.size)
    const kind = p.collection === 'float' ? 'float' : p.collection === 'picture' || p.collection === 'irregular' || p.collection === 'album' ? 'picture' : null
    const ready = p.availability === 'in-stock' && (p.stock ?? 0) > 0
    if (!size || !kind || !p.slug || !p.wood || (p.availability === 'in-stock' && !ready)) return []
    const first = p.images?.[0]?.image
    return [{ slug: p.slug, title: p.title, wood: p.wood, kind, size, price: p.price, ready, leadTime: p.leadTime, img: imageUrl(first as any, 'thumb') }]
  })

  const headline = home?.headline || 'Frames made from real wood, one at a time.'
  const intro =
    home?.intro ||
    'Walnut, cherry, red oak and maple, milled and mitered by hand in Grand Rapids. Pick one off the bench, or send me your art and I’ll build to fit.'
  const heroSrc = imageUrl(home?.heroImage, 'large')
  const heroDims = heroSrc ? imageDims(home?.heroImage) : null
  const process = home?.process?.length ? home.process : DEFAULT_PROCESS
  const photoA = imageUrl(home?.process?.[0]?.image, 'card') || '/img/rough-lumber.jpg'
  const photoB = imageUrl(home?.process?.[1]?.image, 'card') || '/img/stack-splines.jpg'
  const leadTime = featured.docs.find((p) => p.availability === 'made-to-order' && p.leadTime)?.leadTime

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <Reveal>
            <h1>{headline}</h1>
            <p className="lede">{intro}</p>
            <div className="btn-row">
              <Link href="/shop" className="btn">Shop frames</Link>
              <Link href="/custom-framing" className="btn btn-ghost">Get a custom quote</Link>
            </div>
          </Reveal>
          <Reveal className={`hero-figure${heroDims ? ' has-dims' : ''}`} delay={120}>
            {heroDims ? <Dim v>{px(heroDims.h)}</Dim> : null}
            <div className="hero-photo marked">
              {heroSrc ? (
                <img src={heroSrc} alt="Mitered hardwood frame corners with contrasting splines" />
              ) : (
                <FrameArt wood="walnut" ratio="4 / 3" variant={0} thickness="wide" />
              )}
              <span className="hero-callout"><i aria-hidden="true" />Splined miter, 45°</span>
            </div>
            {heroDims ? <Dim>{px(heroDims.w)}</Dim> : null}
          </Reveal>
        </div>
      </section>

      <div className="spec-strip">
        <ul className="wrap">
          <li><b>4 species</b> · walnut, cherry, oak, maple</li>
          <li><b>Lead time</b> · {leadTime || 'made to order'}</li>
          <li><b>Pickup</b> · Grand Rapids, free</li>
          <li><b>Shipping</b> · {settings?.shippingRate ? `US, ${money(settings.shippingRate)} flat` : 'US'}</li>
        </ul>
      </div>

      {featured.docs.length ? (
        <section className="section">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>On the bench right now</h2>
              <Link href="/shop" className="text-link">See everything</Link>
            </Reveal>
            <div className="product-grid">
              {featured.docs.map((p, i) => (
                <Reveal key={p.id} delay={i * 70}>
                  <ProductCard p={p} i={i} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="wrap"><hr className="ruler" /></div>

      <section className="section">
        <div className="wrap process-grid">
          <div>
            <Reveal>
              <h2>From the sawmill to your wall</h2>
              <p className="lede">Every frame starts as a rough board I picked out, so no two share the same grain.</p>
            </Reveal>
            <ol className="process-steps">
              {process.map((s: any, i: number) => (
                <Reveal as="li" key={i} className="process-step" delay={i * 60}>
                  <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{s.title}</h3>
                    {s.body ? <p>{s.body}</p> : null}
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal className="process-photos" delay={120}>
            <figure>
              <div className="photo marked"><img src={photoA} alt="Rough-sawn boards before milling" loading="lazy" /></div>
              <figcaption>01 · Rough stock</figcaption>
            </figure>
            <figure>
              <div className="photo marked"><img src={photoB} alt="A stack of frames showing splined corners" loading="lazy" /></div>
              <figcaption>02 · Splined corners</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="section cutlist-sec">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <h2>Every frame starts as a cut list</h2>
              <p className="lede">Put in your art’s size and the drawing and parts list redraw for it. It’s the same math I do before a board touches the saw.</p>
            </div>
          </Reveal>
          <CutListTool bench={bench} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal className="section-head">
            <h2>Four woods, four personalities</h2>
            <Link href="/shop" className="text-link">Shop by wood</Link>
          </Reveal>
          <div className="wood-grid">
            {WOODS.map((w, i) => (
              <Reveal key={w.key} delay={i * 70} className="wood-card">
                <Link href={`/shop?wood=${w.key}`}>
                  <div className={`board swatch-${w.key}`} data-stock={w.code} aria-hidden />
                  <h3>{w.name}</h3>
                  <p>{w.note}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section night">
        <div className="wrap custom-grid">
          <Reveal>
            <h2>{home?.customHeadline || 'Have something that needs a frame?'}</h2>
            <p className="lede">
              {home?.customBody ||
                'Prints, canvases, a kid’s drawing, a jersey. Send a photo and the size. You get a quote you can check line by line before you pay a cent.'}
            </p>
            <div className="btn-row">
              <Link href="/custom-framing" className="btn btn-light">Start a custom order</Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="work-order">
              <div className="wo-head">
                <h3>Work order</h3>
                <span>Quote #0142</span>
              </div>
              <dl className="spec">
                <div><dt>Frame</dt><dd>Picture frame</dd></div>
                <div><dt>Wood</dt><dd>Walnut</dd></div>
                <div><dt>Size</dt><dd>16 × 20 in</dd></div>
                <div><dt>Framing</dt><dd>Signed print</dd></div>
                <div><dt>Ready by</dt><dd>Two weeks out</dd></div>
                <div><dt>Delivery</dt><dd>Pickup, Grand Rapids</dd></div>
                <div className="spec-price"><dt>Price</dt><dd><span className="blank">your price</span></dd></div>
              </dl>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
