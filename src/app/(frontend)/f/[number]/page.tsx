import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import { payloadClient } from '@/lib/payload'
import { imageUrl } from '@/lib/media'
import { inches, WOOD_NOTES, WOOD_TONES } from '@/lib/format'
import { frameName, frameNo, framePath, parseFrameNo, sizeLabel } from '@/lib/frames'
import { CARE_DEFAULT, GLAZING_DEFAULT, SWAP_FLOAT_DEFAULT, SWAP_PICTURE_DEFAULT } from '@/globals/frameCareDefaults'
import { CornerSketch } from '../../components/CornerSketch'
import { FrameArt } from '../../components/FrameArt'

export const revalidate = 60

type Props = { params: Promise<{ number: string }> }

// overrideAccess: false reads it the way a stranger would, so private fields
// (order, quote, notes) and unpublished frames never reach this page.
const getFrame = cache(async (n: number) => {
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'frames', where: { frameNumber: { equals: n } }, limit: 1, depth: 1, overrideAccess: false })
  return docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = parseFrameNo((await params).number)
  const f = n ? await getFrame(n) : null
  if (!n || !f) return {}
  const img = imageUrl(f.photos?.[0]?.image, 'large')
  return {
    title: `Frame No. ${frameNo(n)}`,
    description: `${frameName(f)}, made by hand in Grand Rapids, Michigan.`,
    openGraph: img ? { images: [img] } : undefined,
    // For whoever has the frame, not for search results.
    robots: { index: false },
  }
}

export default async function FramePage({ params }: Props) {
  const raw = (await params).number
  const n = parseFrameNo(raw)
  if (!n) notFound()
  if (raw !== frameNo(n)) redirect(framePath(n))
  const f = await getFrame(n)
  if (!f) notFound()

  const payload = await payloadClient()
  const [care, settings] = await Promise.all([
    payload.findGlobal({ slug: 'frame-care' }).catch(() => null),
    payload.findGlobal({ slug: 'settings' }).catch(() => null),
  ])

  const isFloat = f.frameType === 'float'
  const name = frameName(f)
  const made = f.dateMade ? new Date(f.dateMade).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'America/Detroit' }) : ''
  const photos = (f.photos || []).map((p) => p.image).filter((m) => imageUrl(m))
  const alt = (m: (typeof photos)[number]) => (typeof m === 'object' && m?.alt) || name
  // Shadow boxes and one-offs open differently, so the steps would be wrong for them.
  const swap = isFloat ? care?.swapFloat || SWAP_FLOAT_DEFAULT : f.frameType === 'shadowbox' || f.frameType === 'other' ? '' : care?.swapPicture || SWAP_PICTURE_DEFAULT

  const specs = [
    ['Wood', f.wood ? WOOD_TONES[f.wood]?.label : ''],
    ['Splines', f.splineWood ? WOOD_TONES[f.splineWood]?.label : ''],
    ['Finish', f.finish],
    [isFloat ? 'Canvas' : 'Holds', sizeLabel(f.openingWidth, f.openingHeight)],
    ['Canvas depth', isFloat && f.canvasDepth ? `${inches(f.canvasDepth)} in` : ''],
    ['Art, inside the mat', isFloat ? '' : sizeLabel(f.artWidth, f.artHeight)],
    ['Outside', sizeLabel(f.outsideWidth, f.outsideHeight)],
    ['Face width', f.faceWidth ? `${inches(f.faceWidth)} in` : ''],
  ].filter(([, v]) => v)

  return (
    <div className="page-top frame-page">
      <div className="wrap">
        <header className="frame-head">
          <CornerSketch />
          <h1>Frame No. {frameNo(n)}</h1>
          <p className="lede">
            {name}, made by hand in Grand Rapids{made ? `, ${made}` : ''}.
          </p>
        </header>

        <div className="pdp">
          <div className="pdp-gallery">
            {photos.length ? (
              <>
                <div className="photo marked frame-lead">
                  <img src={imageUrl(photos[0], 'large')!} alt={alt(photos[0])} />
                </div>
                {photos.length > 1 ? (
                  <div className="pdp-thumbs">
                    {photos.slice(1).map((m, i) => (
                      <div className="photo" key={i}>
                        <img src={imageUrl(m, 'card')!} alt={alt(m)} loading="lazy" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="pdp-placeholder">
                <FrameArt
                  wood={f.wood}
                  ratio={f.openingWidth && f.openingHeight ? `${f.openingWidth} / ${f.openingHeight}` : '4 / 5'}
                  thickness={isFloat ? 'thin' : 'wide'}
                  mat={Boolean(f.artWidth && !isFloat)}
                  alt={name}
                />
              </div>
            )}
          </div>

          <div className="pdp-info">
            {f.story ? (
              <section className="frame-story">
                <h2>About this one</h2>
                <p>{f.story}</p>
              </section>
            ) : null}
            {specs.length ? (
              <dl className="specs">
                {specs.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            ) : null}
            <div className="frame-again">
              <h2>Want another?</h2>
              <p>The wood and size are already filled in. Change anything you like, and I’ll send you a price.</p>
              <Link href={`/custom-framing?frame=${frameNo(n)}`} className="btn btn-block">Make me another like this</Link>
            </div>
            {f.wood && WOOD_NOTES[f.wood] ? (
              <div className="wood-note">
                <div className={`board swatch-${f.wood}`} aria-hidden />
                <p>{WOOD_NOTES[f.wood]}</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="frame-care">
          <Steps title="Looking after it" text={[care?.care || CARE_DEFAULT, isFloat ? '' : care?.glazing || GLAZING_DEFAULT].join('\n')} />
          {swap ? <Steps title={isFloat ? 'Changing the canvas' : 'Changing the art'} text={swap} ordered /> : null}
        </div>

        {settings?.contactEmail ? (
          <p className="frame-help">
            Something loose, scratched or not right?{' '}
            <a className="text-link" href={`mailto:${settings.contactEmail}?subject=${encodeURIComponent(`Frame No. ${frameNo(n)}`)}`}>Email me</a> and mention the frame number.
          </p>
        ) : null}
      </div>
    </div>
  )
}

function Steps({ title, text, ordered = false }: { title: string; text: string; ordered?: boolean }) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const List = ordered ? 'ol' : 'ul'
  return (
    <section>
      <h2>{title}</h2>
      <List>
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </List>
    </section>
  )
}
