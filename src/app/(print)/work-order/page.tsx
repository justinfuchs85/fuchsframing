import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import QRCode from 'qrcode'
import { payloadClient } from '@/lib/payload'
import { calc, FLOAT, floatFromQuote, isWood, matFromQuote, matLabel, parts, woodOf, x2, type Calc } from '@/lib/cutlist'
import { inches, money } from '@/lib/format'
import { ARTWORK_TYPES, FRAME_TYPES } from '@/lib/quoteSummary'
import { parseSize, priceFrame, toRates } from '@/lib/pricing'
import { FrontView, SectionView } from '../../(frontend)/components/CutList'
import { Mark } from '../../(frontend)/components/Drawing'
import { PrintBar } from './PrintBar'

export const dynamic = 'force-dynamic'

type SP = { quote?: string; w?: string; h?: string; wood?: string; face?: string; mat?: string; ship?: string; batch?: string; fw?: string; fh?: string; wt?: string; type?: string; depth?: string }

const PRIORITY: Record<string, string> = { rush: 'Rush', high: 'High', normal: 'Normal', low: 'Low' }
const STEPS = [
  'Pick and mill stock',
  'Rip to width, cut rabbet',
  'Miter rails and stiles',
  'Glue up, check square',
  'Cut and glue splines',
  'Flush splines, sand',
  'Finish coat 1',
  'Finish coat 2',
  'Cut glazing and backing',
  'Cut mat',
  'Fit art, close up the back',
  'Hardware and bumpers',
  'Photo for the records',
  'Pack, or text for pickup',
]
// a float has no glass, mat or backing; the canvas screws in through the ledge
const FLOAT_STEPS = [
  'Pick and mill stock',
  'Rip to width, cut deep rabbet',
  'Miter rails and stiles',
  'Dry fit around the canvas',
  'Glue up, check square',
  'Cut and glue splines',
  'Flush splines, sand',
  'Finish coat 1',
  'Finish coat 2',
  'Pre-drill the ledge',
  'Center canvas, check gap, screw in',
  'Hardware and bumpers',
  'Photo for the records',
  'Pack, or text for pickup',
]
const label = (list: { label: string; value: string }[], v?: string | null) => list.find((o) => o.value === v)?.label || v || ''

export default async function WorkOrder({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent('/work-order?' + new URLSearchParams(sp as any).toString())}`)

  const site = process.env.NEXT_PUBLIC_SERVER_URL || 'https://fuchsframing.com'
  const pricing = toRates(await payload.findGlobal({ slug: 'pricing', user, overrideAccess: false }).catch(() => ({})))

  // ---- where the job comes from: a saved quote, or the calculator (walk-in) ----
  let q: any = null
  let order: any = null
  if (sp.quote) {
    q = await payload.findByID({ collection: 'quote-requests', id: sp.quote, depth: 1, user, overrideAccess: false }).catch(() => null)
    if (!q) notFound()
    order = (await payload.find({ collection: 'orders', where: { quote: { equals: q.id } }, limit: 1, depth: 0, user, overrideAccess: false }).catch(() => null))?.docs?.[0] || null
  }

  const size = q ? parseSize(q.finalSize || q.artworkSize) : sp.w && sp.h ? ([+sp.w, +sp.h] as [number, number]) : null
  const woodRaw = q ? q.quotedWood || q.woodPreference : sp.wood
  const wood = isWood(woodRaw) ? woodRaw : null
  const face = +(q ? q.faceWidth : sp.face) || 1.5
  // standard mat unless the quote (or the calculator link) asks for one sized to a frame
  const fromLink = sp.mat === 'custom' && sp.fw && sp.fh ? { size: [+sp.fw, +sp.fh] as [number, number], weight: +(sp.wt || 0) || 0 } : null
  const { mat, fit } = q ? matFromQuote(q) : { mat: sp.mat === 'custom' ? 0 : +(sp.mat || 0) || 0, fit: fromLink }
  const ship = q ? !q.pickup : sp.ship === '1'
  const flt = q ? floatFromQuote(q) : sp.type === 'float' ? { depth: +(sp.depth || 0) || null } : null
  const c: Calc | null = size && wood && size[0] > 0 && size[1] > 0 ? calc(size[0], size[1], face, mat, wood, fit, flt) : null
  const est = c ? priceFrame({ w: size![0], h: size![1], face, mat, fit, float: flt, wood: wood!, ship, batch: q ? 1 : +(sp.batch || 1) || 1 }, pricing) : null

  const number = q ? `Q-${String(q.id).padStart(4, '0')}` : 'Walk-in'
  const adminUrl = q ? `${site}/admin/collections/quote-requests/${q.id}` : `${site}/admin/globals/pricing`
  const qr = await QRCode.toString(adminUrl, { type: 'svg', margin: 0, color: { dark: '#1B2232', light: '#0000' } })
  const priority = q?.priority || 'normal'
  const photo = q?.artworkPhoto && typeof q.artworkPhoto === 'object' ? q.artworkPhoto.sizes?.thumbnail?.url || q.artworkPhoto.url : null
  const price = q?.quotedPrice ?? est?.price ?? null
  const paid = q?.status === 'paid' || Boolean(order)

  const Blank = ({ w = '100%' }: { w?: string }) => <span className="wo-blank" style={{ width: w }} />

  return (
    <>
      <PrintBar back={q ? `/admin/collections/quote-requests/${q.id}` : '/admin/globals/pricing'} />
      <main className="wo-sheet">
        {/* ---- title block ---- */}
        <header className="wo-head">
          <div className="wo-brand">
            <Mark size={30} />
            <div>
              <div className="wo-word">Fuchs Framing</div>
              <div className="wo-small">Handmade hardwood frames, Grand Rapids</div>
            </div>
          </div>
          <div className="wo-title">
            <h1>Work order</h1>
            <div className="wo-num">{number}</div>
          </div>
          <div className={`wo-priority p-${priority}`}>
            <span>Priority</span>
            <b>{PRIORITY[priority]}</b>
          </div>
        </header>

        <section className="wo-dates">
          <div><span>Ready by</span><b>{q?.readyBy ? shortDay(q.readyBy) : <Blank w="9em" />}</b></div>
          <div><span>Customer needs it by</span><b>{q?.neededBy || <Blank w="9em" />}</b></div>
          <div><span>Delivery</span><b>{q ? (ship ? 'Ship' : 'Local pickup') : ship ? 'Ship' : 'Pickup'}</b></div>
          <div><span>Opened</span><b>{shortDay(q ? q.createdAt : new Date().toISOString())}</b></div>
          <div><span>Status</span><b>{q ? (paid ? 'Paid' : label([{ label: 'New', value: 'new' }, { label: 'Quoted', value: 'quoted' }, { label: 'Closed', value: 'closed' }], q.status)) : 'Not quoted'}</b></div>
        </section>

        {/* ---- left: who and what, and the cut list. right: the drawings and their art ---- */}
        <section className="wo-main">
          <div className="wo-left">
          <div className="wo-box">
            <h2>Customer</h2>
            <dl className="wo-dl">
              <div><dt>Name</dt><dd>{q?.name || <Blank />}</dd></div>
              <div><dt>Email</dt><dd>{q?.email || <Blank />}</dd></div>
              <div><dt>Phone</dt><dd>{q?.phone || <Blank />}</dd></div>
              {ship ? <div><dt>Ship to</dt><dd className="wo-pre">{order?.shippingAddress || <Blank />}</dd></div> : null}
              {order ? <div><dt>Order</dt><dd>{order.orderNumber}{order.trackingNumber ? `, tracking ${order.trackingNumber}` : ''}</dd></div> : null}
            </dl>
          </div>
          <div className="wo-box">
            <h2>{q?.quoteTitle ? `Job: ${q.quoteTitle}` : 'Job'}</h2>
            <dl className="wo-dl">
              <div><dt>Frame</dt><dd>{label(FRAME_TYPES, q?.frameType) || 'Picture frame'}</dd></div>
              <div><dt>Framing</dt><dd>{q ? label(ARTWORK_TYPES, q.artworkType) || '—' : <Blank />}</dd></div>
              <div><dt>Wood</dt><dd>{wood ? `${woodOf(wood).label}, ${woodOf(woodOf(wood).spline).label.toLowerCase()} splines` : <Blank />}</dd></div>
              <div><dt>{c?.float ? 'Canvas' : 'Art size'}</dt><dd className="mono">{c ? `${x2(c.art)} in` : q?.artworkSize || <Blank />}</dd></div>
              {c?.float ? (
                <>
                  <div><dt>Canvas depth</dt><dd className="mono">{c.float.measured ? `${inches(c.float.depth)} in` : `${inches(c.float.depth)} in, assumed`}</dd></div>
                  <div><dt>Wall, gap</dt><dd className="mono">{inches(FLOAT.wall)} in wall, {inches(FLOAT.gap)} in gap</dd></div>
                </>
              ) : (
                <>
                  <div><dt>Face width</dt><dd className="mono">{inches(face)} in</dd></div>
                  <div><dt>Mat</dt><dd className="mono">{c ? matLabel(c) : 'None'}</dd></div>
                </>
              )}
              <div><dt>Outside</dt><dd className="mono"><b>{c ? `${x2(c.outside)} in` : '—'}</b></dd></div>
            </dl>
            {c?.problem ? <p className="wo-flag"><b>Check first.</b> {c.problem.text}</p> : null}
          </div>
        {/* ---- cut list ---- */}
        {c ? (
          <div>
            <h2 className="wo-h">Cut list</h2>
            <table className="wo-table">
              <thead><tr><th>Part</th><th>Name</th><th>Stock</th><th className="r">Qty</th><th className="r">W × T × L (in)</th><th className="ck">Cut</th></tr></thead>
              <tbody>
                {parts(c).map((p) => (
                  <tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.stock}</td><td className="r">{p.qty}</td><td className="r mono">{p.size}</td><td className="ck"><span className="wo-check" /></td></tr>
                ))}
              </tbody>
            </table>
            <p className="wo-small">
              {c.float
                ? `Miters 45°, long point. Board ${x2(c.float.board)}, rabbet ${x2(c.float.rabbet)}, leaves a ${inches(FLOAT.wall)} in wall and ${inches(FLOAT.ledge)} in ledge. Inside walls ${x2(c.fits)}. Canvas face ${inches(FLOAT.proud)} in below the front. No glass, mat or backing.`
                : `Miters 45°. Rails and stiles at long point. Rabbet ${inches(0.25)} × ${inches(0.375)}. Sight ${x2(c.sight)} in.`}
            </p>
          </div>
        ) : null}

          </div>
          <div className="wo-right">
            {c ? (
              <>
                <FrontView c={c} sketch={null} />
                <SectionView c={c} />
                {photo ? (
                  <figure className="wo-photo">
                    <img src={photo} alt="Customer artwork" />
                    <figcaption>Their artwork, as sent</figcaption>
                  </figure>
                ) : null}
              </>
            ) : (
              <p className="wo-warn">Add a size like 16x20 and a wood to the quote to get the drawing and cut list.</p>
            )}
          </div>
        </section>

        {/* ---- notes ---- */}
        <section className="wo-notes">
          <div className="wo-box">
            <h2>Customer notes</h2>
            <p className="wo-pre">{q?.message || '—'}</p>
          </div>
          <div className="wo-box">
            <h2>What they approved</h2>
            <p className="wo-pre">{q?.quoteDetails || '—'}</p>
          </div>
          <div className="wo-box">
            <h2>Private notes</h2>
            <p className="wo-pre">{q?.privateNotes || ''}</p>
            <div className="wo-lines"><span /><span /></div>
          </div>
        </section>

        {/* ---- money and steps ---- */}
        <section className="wo-bottom">
          <div className="wo-box">
            <h2>Price</h2>
            <dl className="wo-dl">
              <div><dt>{q?.quotedPrice != null ? 'Quoted' : 'Suggested'}</dt><dd className="mono"><b>{price != null ? money(price) : '—'}</b>{paid ? ', paid' : ''}</dd></div>
              {est ? <div><dt>Materials</dt><dd className="mono">about {money(est.materials)}</dd></div> : null}
              {est ? <div><dt>Your time</dt><dd className="mono">about {est.hours.toFixed(1)} hrs</dd></div> : null}
              {est && price ? <div><dt>Works out to</dt><dd className="mono">{money((price - (price * pricing.stripePct) / 100 - pricing.stripeFixed - est.materials) / est.hours)}/hr</dd></div> : null}
            </dl>
            <div className="wo-qr">
              <div dangerouslySetInnerHTML={{ __html: qr }} />
              <span>Scan to open {q ? 'this quote' : 'the calculator'} in the admin</span>
            </div>
          </div>
          <div className="wo-box">
            <h2>Steps</h2>
            <ol className="wo-steps">
              {(c?.float ? FLOAT_STEPS : STEPS.filter((s) => (s === 'Cut mat' ? Boolean(c?.matOpening) : true))).map((s) => (
                <li key={s}><span className="wo-check" />{s}<span className="wo-init" /></li>
              ))}
            </ol>
          </div>
        </section>

        <footer className="wo-foot">
          <span>{number}, printed {shortDay(new Date().toISOString())}</span>
          <span>Measured twice, cut once.</span>
        </footer>
      </main>
    </>
  )
}

function shortDay(v: string) {
  return new Date(v).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Detroit' })
}
