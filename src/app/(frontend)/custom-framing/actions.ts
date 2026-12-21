'use server'
import { payloadClient } from '@/lib/payload'
import { parseSize } from '@/lib/cutlist'
import { frameNo, parseFrameNo } from '@/lib/frames'

export type QuoteState = { ok?: boolean; error?: string }

const MAX_BYTES = 4 * 1024 * 1024 // Vercel rejects request bodies over 4.5 MB
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']

export async function submitQuote(_prev: QuoteState, form: FormData): Promise<QuoteState> {
  // Honeypot: real people never fill this hidden field.
  if (form.get('company')) return { ok: true }

  const name = String(form.get('name') || '').trim()
  const email = String(form.get('email') || '').trim()
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Please add your name and a valid email.' }

  const w = String(form.get('width') || '').trim()
  const h = String(form.get('height') || '').trim()
  // a frame size means a mat sized to fit it; blank means size the frame to the art
  const frameRaw = String(form.get('frameSize') || '').trim()
  const frame = frameRaw ? parseSize(frameRaw) : null
  if (frameRaw && (!frame || frame[0] < 4 || frame[1] < 4 || frame[0] > 72 || frame[1] > 72)) return { error: 'Write the frame size like 16 x 20, or leave it blank.' }
  const frameSize = frame ? `${frame[0]} x ${frame[1]} in` : ''
  // canvases get a float frame; their depth sets the board width
  const isCanvas = form.get('artworkType') === 'canvas'
  const depthRaw = String(form.get('canvasDepth') || '').trim().replace('"', '')
  const depthNum = depthRaw === '¾' ? 0.75 : depthRaw === '1½' ? 1.5 : parseFloat(depthRaw)
  const canvasDepth = isCanvas && depthNum > 0 && depthNum <= 4 ? depthNum : undefined
  const payload = await payloadClient()

  let artworkPhoto: number | undefined
  const file = form.get('photo')
  if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
    if (file.size > MAX_BYTES) return { error: 'That photo is too large. Try a screenshot of it, or email it after you send the form.' }
    if (!PHOTO_TYPES.includes(file.type)) return { error: 'The photo needs to be a JPG, PNG, WebP or HEIC image.' }
    const media = await payload.create({
      collection: 'quote-photos',
      data: { alt: `Artwork photo from ${name}` },
      file: { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type, name: `quote-${Date.now()}-${(file.name || 'artwork.jpg').replace(/[^a-zA-Z0-9._-]/g, '')}`, size: file.size },
    })
    artworkPhoto = media.id as number
  }

  const product = String(form.get('product') || '')
  // came from a frame's own page (/f/0142), by tapping its tag
  const likeFrame = parseFrameNo(String(form.get('frame') || ''))
  const message = String(form.get('message') || '').trim()

  const doc = await payload.create({
    collection: 'quote-requests',
    overrideAccess: true,
    data: {
      name,
      email,
      phone: String(form.get('phone') || ''),
      artworkType: (form.get('artworkType') as any) || 'unsure',
      artworkSize: w && h ? `${w} x ${h} in` : '',
      woodPreference: (form.get('wood') as any) || 'help',
      // carried over from the cut list on the homepage, when they came from there
      faceWidth: (['1', '1.5', '2'].includes(String(form.get('faceWidth'))) ? String(form.get('faceWidth')) : '1.5') as any,
      ...(isCanvas ? { frameType: 'float' as const, canvasDepth } : {}),
      matBorder: (frame && !isCanvas ? 'custom' : ['0', '2', '3'].includes(String(form.get('matBorder'))) ? String(form.get('matBorder')) : '0') as any,
      frameSize: isCanvas ? '' : frameSize,
      matFrameSize: isCanvas ? '' : frameSize,
      neededBy: String(form.get('neededBy') || ''),
      pickup: form.get('pickup') === 'on',
      message: likeFrame ? `[Asked from frame No. ${frameNo(likeFrame)}]\n${message}` : product ? `[Asked from product: ${product}]\n${message}` : message,
      artworkPhoto,
      status: 'new',
    },
  })

  if (process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL) {
    await payload
      .sendEmail({
        to: process.env.NOTIFY_EMAIL,
        replyTo: email,
        subject: `Custom frame request from ${name}`,
        text: `${name} <${email}>\nSize: ${doc.artworkSize || 'n/a'}${frameSize ? `\nFrame size: ${frameSize} (custom mat)` : ''}\nWood: ${doc.woodPreference}\n\n${message}\n\n${process.env.NEXT_PUBLIC_SERVER_URL}/admin/collections/quote-requests/${doc.id}`,
      })
      .catch((e: unknown) => payload.logger.error({ err: e }, 'Quote alert email failed'))
  }
  return { ok: true }
}
