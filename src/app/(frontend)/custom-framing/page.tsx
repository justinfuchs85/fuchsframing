import type { Metadata } from 'next'
import { QuoteForm } from './QuoteForm'
import { FrameArt } from '../components/FrameArt'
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

export default async function Custom({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams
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
                <strong>{s.t}</strong>
                <span>{s.b}</span>
              </Reveal>
            ))}
          </ol>
          <Reveal className="custom-side-art">
            <FrameArt wood="cherry" ratio="3 / 4" variant={5} thickness="wide" />
          </Reveal>
        </div>
        <div className="custom-form-wrap">
          <QuoteForm product={product} />
        </div>
      </div>
    </div>
  )
}
