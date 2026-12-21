'use client'
import { useActionState, useState } from 'react'
import { submitQuote, type QuoteState } from './actions'

/** Phone photos are often 3–8 MB; shrink to a 2400px JPEG so they fit under Vercel's 4.5 MB request limit. */
async function shrinkPhoto(fd: FormData) {
  const f = fd.get('photo')
  if (!(f instanceof File) || f.size === 0 || f.size < 1_500_000) return
  try {
    const bmp = await createImageBitmap(f)
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    if (blob) fd.set('photo', new File([blob], f.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }))
  } catch {
    // Browser can't decode it (e.g. HEIC outside Safari): send the original and let the server size-check it.
  }
}

export function QuoteForm({ frame, note, product, width, height, face, wood, faceWidth, matBorder, frameSize, artworkType, canvasDepth }: { frame?: string; note?: string; artworkType?: string; canvasDepth?: string; product?: string; width?: string; height?: string; face?: string; wood?: string; faceWidth?: string; matBorder?: string; frameSize?: string }) {
  const [state, dispatch, pending] = useActionState<QuoteState, FormData>(submitQuote, {})
  const action = async (fd: FormData) => {
    await shrinkPhoto(fd)
    dispatch(fd)
  }
  const [preview, setPreview] = useState<string | null>(null)
  const [kind, setKind] = useState(artworkType || 'print')

  if (state.ok)
    return (
      <div className="form-done" role="status">
        <h2>Got it, thank you.</h2>
        <p className="lede">I will look it over and reply by email, usually within a couple of days, with a price and a wood suggestion.</p>
      </div>
    )

  return (
    <form action={action} className="quote-form">
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
      {frame ? <input type="hidden" name="frame" value={frame} /> : null}
      {product ? <input type="hidden" name="product" value={product} /> : null}

      <fieldset>
        <legend>What are we framing?</legend>
        <div className="choice-row">
          {[
            ['print', 'Print or photo'],
            ['canvas', 'Canvas'],
            ['paper', 'Original on paper'],
            ['object', 'Object or keepsake'],
          ].map(([v, l], i) => (
            <label key={v} className="choice">
              <input type="radio" name="artworkType" value={v} defaultChecked={artworkType ? v === artworkType : i === 0} onChange={() => setKind(v)} />
              <span>{l}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {faceWidth ? <input type="hidden" name="faceWidth" value={faceWidth} /> : null}
      {matBorder ? <input type="hidden" name="matBorder" value={matBorder} /> : null}
      <div className="field-row">
        <label className="field">
          <span>Width (in)</span>
          <input name="width" inputMode="decimal" placeholder="16" defaultValue={width} />
        </label>
        <label className="field">
          <span>Height (in)</span>
          <input name="height" inputMode="decimal" placeholder="20" defaultValue={height} />
        </label>
        <label className="field">
          <span>Wood</span>
          <select name="wood" defaultValue={wood || 'help'}>
            <option value="help">Help me choose</option>
            <option value="walnut">Walnut</option>
            <option value="cherry">Cherry</option>
            <option value="oak">Red Oak</option>
            <option value="maple">Maple</option>
          </select>
        </label>
      </div>

      {kind === 'canvas' ? (
        <label className="field">
          <span>Canvas depth (in)</span>
          <input name="canvasDepth" inputMode="decimal" placeholder="1.5" defaultValue={canvasDepth} aria-describedby="canvas-depth-help" />
          <small id="canvas-depth-help" className="field-help">How thick the canvas is from front to back. Most are ¾ or 1½ in. A canvas gets a float frame, with a small gap all round and no glass.</small>
        </label>
      ) : (
      <label className="field">
        <span>Frame size, if you have one in mind (optional)</span>
        <input name="frameSize" placeholder="e.g. 16 x 20" defaultValue={frameSize} aria-describedby="frame-size-help" />
        <small id="frame-size-help" className="field-help">Leave it blank and I will size the frame to your art, with a standard mat if you want one. Fill it in if the frame needs to be a set size, and the mat will fill the space around the art.</small>
      </label>
      )}

      <label className="field upload">
        <span>A photo of the piece (optional, helps a lot)</span>
        <input
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={(e) => {
            const f = e.target.files?.[0]
            setPreview(f ? URL.createObjectURL(f) : null)
          }}
        />
        {preview ? <img src={preview} alt="Your upload" className="upload-preview" /> : null}
      </label>

      <label className="field">
        <span>Anything else?</span>
        <textarea name="message" rows={4} placeholder="Where it will hang, colors in the room, a deadline, a frame on the site you liked…" defaultValue={note ? note : face ? `From the cut list: ${face}.` : undefined} />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Phone (optional)</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className="field">
          <span>Need it by (optional)</span>
          <input name="neededBy" placeholder="e.g. Mother’s Day" />
        </label>
      </div>
      <label className="check">
        <input type="checkbox" name="pickup" /> I can pick up in Grand Rapids
      </label>

      {state.error ? <p className="error" role="alert">{state.error}</p> : null}
      <button className="btn" disabled={pending}>{pending ? 'Sending…' : 'Send my request'}</button>
    </form>
  )
}
