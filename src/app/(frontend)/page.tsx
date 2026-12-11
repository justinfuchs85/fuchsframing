import Link from 'next/link'
import { payloadClient } from '@/lib/payload'
import { imageUrl } from '@/lib/media'
import { FrameArt } from './components/FrameArt'
import { ProductCard } from './components/ProductCard'
import { Reveal } from './components/Reveal'
import { HeroParallax } from './components/HeroParallax'

export const revalidate = 60

const WOODS = [
  { key: 'walnut', name: 'Walnut', note: 'Dark chocolate brown with streaks of cream sapwood. The most asked-for.' },
  { key: 'cherry', name: 'Cherry', note: 'Starts a pinkish tan and deepens to warm red-brown in sunlight over a year or so.' },
  { key: 'oak', name: 'Red Oak', note: 'Open, bold grain and a honey color. Sturdy and a little rustic.' },
  { key: 'maple', name: 'Maple', note: 'Pale and quiet with a tight grain. Lets bright art do the talking.' },
]

const DEFAULT_PROCESS = [
  { title: 'It starts as rough lumber', body: 'Boards come from a local sawmill, mostly walnut, cherry and red oak. Some still have bark on them.' },
  { title: 'Milled, cut and joined', body: 'Each board is planed, ripped to width and cut into mitered corners that are glued and pinned.' },
  { title: 'Sanded and oiled', body: 'A hand-rubbed oil finish brings out the grain. Small saw marks sometimes stay. That is on purpose.' },
  { title: 'Ready for your wall', body: 'Glazing, backing and hanging hardware go in, and it ships or waits for pickup.' },
]

export default async function Home() {
  const payload = await payloadClient()
  const [home, featured] = await Promise.all([
    payload.findGlobal({ slug: 'home-page', depth: 1 }).catch(() => null),
    payload.find({ collection: 'products', where: { featured: { equals: true } }, sort: 'sortOrder', limit: 4, depth: 1 }),
  ])

  const headline = home?.headline || 'Frames made from real wood, one at a time.'
  const intro =
    home?.intro ||
    'Walnut, cherry, oak and maple, cut and joined by hand in Grand Rapids. Pick one from the shop, or send me your art and I will build a frame for it.'
  const heroSrc = imageUrl(home?.heroImage, 'large')
  const process = home?.process?.length ? home.process : DEFAULT_PROCESS

  return (
    <>
      <section className={`hero${heroSrc ? ' has-photo' : ''}`}>
        {heroSrc ? (
          <img className="hero-photo" src={heroSrc} alt="" />
        ) : (
          <HeroParallax>
            <div className="wall">
              <FrameArt wood="walnut" ratio="4 / 5" variant={0} className="wall-a" thickness="wide" />
              <FrameArt wood="cherry" ratio="1 / 1" variant={1} className="wall-b" />
              <FrameArt wood="maple" ratio="3 / 4" variant={2} className="wall-c" />
              <FrameArt wood="oak" ratio="4 / 3" variant={3} className="wall-d" thickness="thin" mat={false} />
            </div>
          </HeroParallax>
        )}
        <div className="wrap hero-copy">
          <h1>{headline}</h1>
          <p className="lede">{intro}</p>
          <div className="btn-row">
            <Link href="/shop" className="btn">Shop frames</Link>
            <Link href="/custom-framing" className="btn btn-ghost">Get a custom quote</Link>
          </div>
        </div>
      </section>

      {featured.docs.length ? (
        <section className="section">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>On the bench right now</h2>
              <Link href="/shop" className="text-link">See everything</Link>
            </Reveal>
            <div className="product-grid">
              {featured.docs.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProductCard p={p} i={i} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section process">
        <div className="wrap process-grid">
          <div className="process-intro">
            <Reveal>
              <h2>From the sawmill to your wall</h2>
              <p className="muted">Every frame is cut from a board I picked out, so no two have the same grain.</p>
            </Reveal>
          </div>
          <ol className="process-steps">
            {process.map((s: any, i: number) => {
              const src = imageUrl(s.image, 'card')
              return (
                <Reveal as="li" key={i} className="process-step">
                  <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{s.title}</h3>
                    {s.body ? <p>{s.body}</p> : null}
                  </div>
                  {src ? <img className="step-photo" src={src} alt="" loading="lazy" /> : null}
                </Reveal>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="section woods">
        <div className="wrap">
          <Reveal>
            <h2>Four woods, four personalities</h2>
          </Reveal>
          <div className="wood-grid">
            {WOODS.map((w, i) => (
              <Reveal key={w.key} delay={i * 90} className="wood-card">
                <Link href={`/shop?wood=${w.key}`}>
                  <div className={`swatch swatch-${w.key}`} aria-hidden />
                  <h3>{w.name}</h3>
                  <p>{w.note}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section custom-cta">
        <div className="wrap custom-grid">
          <Reveal className="custom-visual">
            {imageUrl(home?.customImage, 'card') ? (
              <img src={imageUrl(home?.customImage, 'card')!} alt="" />
            ) : (
              <FrameArt wood="walnut" ratio="4 / 3" variant={4} thickness="thin" mat={false} />
            )}
          </Reveal>
          <Reveal className="custom-copy" delay={120}>
            <h2>{home?.customHeadline || 'Have something that needs a frame?'}</h2>
            <p className="lede">
              {home?.customBody ||
                'Prints, canvases, a kid’s drawing, a jersey. Send a photo and the size, and I will reply with a price and a wood recommendation.'}
            </p>
            <Link href="/custom-framing" className="btn">Start a custom order</Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
