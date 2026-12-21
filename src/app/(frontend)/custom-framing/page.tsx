import type { Metadata } from 'next'
import { payloadClient } from '@/lib/payload'
import { inches } from '@/lib/format'
import { frameName, frameNo, parseFrameNo, SAMPLE_FRAME, sizeLabel } from '@/lib/frames'
import { QuoteForm } from './QuoteForm'
import { Reveal } from '../components/Reveal'

export const metadata: Metadata = {
  title: 'Custom framing in Grand Rapids',
  description: 'Custom hardwood frames built to fit your art: prints, canvas float frames, originals and keepsakes. Get a quote from a Grand Rapids woodworker.',
}

const STEPS = [
  { t: 'Send the details', b: 'Size, a photo and any ideas. Measure the art itself, not the old frame.' },
  { t: 'Get a price', b: 'I reply by email with a quote, a wood suggestion and a timeline.' },
  { t: 'Pay when it suits you', b: 'The quote comes with a secure payment link. The frame goes on the bench once it is paid.' },
  { t: 'Pick up or ship', b: 'Drop off and pick up in Grand Rapids, or I can ship a frame for you to fit at home.' },
]

export default async function Custom({ searchParams }: { searchParams: Promise<{ frame?: string; product?: string; w?: string; h?: string; face?: string; mat?: string; wood?: string; fw?: string; fh?: string; type?: string; depth?: string }> }) {
  const sp = await searchParams
  const product = sp.product
  // Sizes carried over from the homepage cut list. Only plain numbers get through.
  const clean = (v?: string) => (v && /^\d{1,2}(\.\d{1,3})?$/.test(v) ? v : undefined)
  const faceIn = ['1', '1.5', '2'].includes(sp.face || '') ? (sp.face === '1.5' ? '1½' : sp.face) : undefined
  const matIn = ['2', '3'].includes(sp.mat || '') ? sp.mat : undefined
  const frameIn = sp.mat === 'custom' && clean(sp.fw) && clean(sp.fh) ? `${sp.fw} x ${sp.fh}` : undefined
  const floatIn = sp.type === 'float'
  const depthIn = floatIn && sp.depth && /^\d(\.\d{1,3})?$/.test(sp.depth) ? sp.depth : undefined
  const face = floatIn ? `canvas float${depthIn ? `, ${depthIn} in deep canvas` : ''}` : faceIn ? `${faceIn} in face width${frameIn ? `, mat to fit a ${frameIn} frame` : matIn ? `, ${matIn} in mat` : ', no mat'}` : undefined
  const like = await fromFrame(sp.frame)
  return (
    <div className="page-top">
      <div className="wrap custom-page">
        <div className="custom-side">
          <Reveal>
            <h1>Custom framing</h1>
            <p className="lede">A frame cut to fit your piece, in the wood that suits it. Custom picture frames start around $75, and canvas float frames start at $250, depending on size and wood.</p>
          </Reveal>
          <ol className="mini-steps">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 70}>
                <b>{String(i + 1).padStart(2, '0')}</b>
                <strong>{s.t}</strong>
                <span>{s.b}</span>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="custom-form-wrap">
          <div className="form-sheet-head">
            <h2>Quote request</h2>
            <span>Measure the art, not the old frame</span>
          </div>
          {like ? <QuoteForm {...like} /> : <QuoteForm product={product} faceWidth={clean(sp.w) && ['1', '1.5', '2'].includes(sp.face || '') ? sp.face : undefined} matBorder={clean(sp.w) ? (['2', '3'].includes(sp.mat || '') ? sp.mat : '0') : undefined} width={clean(sp.w)} height={clean(sp.h)} wood={['walnut', 'cherry', 'oak', 'maple'].includes(sp.wood || '') ? sp.wood : undefined} face={clean(sp.w) ? face : undefined} frameSize={clean(sp.w) ? frameIn : undefined} artworkType={floatIn ? 'canvas' : undefined} canvasDepth={depthIn} />}
        </div>
      </div>
    </div>
  )
}

/** "Make me another like this" on a frame's page: start the form from that frame's specs. */
async function fromFrame(raw?: string) {
  const number = parseFrameNo(raw)
  const f = raw === 'sample' ? SAMPLE_FRAME : number ? await findFrame(number) : null
  if (!f) return null
  const str = (n?: number | null) => (n ? String(n) : undefined)
  const isFloat = f.frameType === 'float'
  // With a mat, the form wants the art size, plus the frame size the mat fills.
  const matted = !isFloat && f.artWidth && f.artHeight
  const holds = f.openingWidth && f.openingHeight
  const size = sizeLabel(f.openingWidth, f.openingHeight)
  return {
    frame: number ? frameNo(number) : undefined,
    note: `${number ? `Another one like frame No. ${frameNo(number)}` : 'One like the sample frame'}: ${[frameName(f), size, f.faceWidth && !isFloat ? `${inches(f.faceWidth)} in face width` : ''].filter(Boolean).join(', ')}.`,
    width: str(matted ? f.artWidth : f.openingWidth),
    height: str(matted ? f.artHeight : f.openingHeight),
    frameSize: matted && holds ? `${f.openingWidth} x ${f.openingHeight}` : undefined,
    wood: f.wood && f.wood !== 'other' ? f.wood : undefined,
    faceWidth: !isFloat && f.faceWidth && [1, 1.5, 2].includes(f.faceWidth) ? String(f.faceWidth) : undefined,
    artworkType: isFloat ? 'canvas' : undefined,
    canvasDepth: isFloat ? str(f.canvasDepth) : undefined,
  }
}

async function findFrame(number: number) {
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'frames', where: { frameNumber: { equals: number } }, limit: 1, depth: 0, overrideAccess: false })
  return docs[0]
}
