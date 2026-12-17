import type { Metadata } from 'next'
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

export default async function Custom({ searchParams }: { searchParams: Promise<{ product?: string; w?: string; h?: string; face?: string; mat?: string; wood?: string; fw?: string; fh?: string; type?: string; depth?: string }> }) {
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
          <QuoteForm product={product} faceWidth={clean(sp.w) && ['1', '1.5', '2'].includes(sp.face || '') ? sp.face : undefined} matBorder={clean(sp.w) ? (['2', '3'].includes(sp.mat || '') ? sp.mat : '0') : undefined} width={clean(sp.w)} height={clean(sp.h)} wood={['walnut', 'cherry', 'oak', 'maple'].includes(sp.wood || '') ? sp.wood : undefined} face={clean(sp.w) ? face : undefined} frameSize={clean(sp.w) ? frameIn : undefined} artworkType={floatIn ? 'canvas' : undefined} canvasDepth={depthIn} />
        </div>
      </div>
    </div>
  )
}
