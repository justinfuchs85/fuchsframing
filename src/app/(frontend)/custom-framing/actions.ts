'use server'
import { payloadClient } from '@/lib/payload'

export type QuoteState = { ok?: boolean; error?: string }

const MAX_BYTES = 12 * 1024 * 1024

export async function submitQuote(_prev: QuoteState, form: FormData): Promise<QuoteState> {
  // Honeypot: real people never fill this hidden field.
  if (form.get('company')) return { ok: true }

  const name = String(form.get('name') || '').trim()
  const email = String(form.get('email') || '').trim()
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Please add your name and a valid email.' }

  const w = String(form.get('width') || '').trim()
  const h = String(form.get('height') || '').trim()
  const payload = await payloadClient()

  let artworkPhoto: number | undefined
  const file = form.get('photo')
  if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
    if (file.size > MAX_BYTES) return { error: 'That photo is over 12 MB. A phone photo at normal size is plenty.' }
    if (!file.type.startsWith('image/')) return { error: 'The photo needs to be an image file (JPG, PNG or HEIC).' }
    const media = await payload.create({
      collection: 'media',
      data: { alt: `Artwork photo from ${name}` },
      file: { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type, name: file.name || 'artwork.jpg', size: file.size },
    })
    artworkPhoto = media.id as number
  }

  const product = String(form.get('product') || '')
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
      neededBy: String(form.get('neededBy') || ''),
      pickup: form.get('pickup') === 'on',
      message: product ? `[Asked from product: ${product}]\n${message}` : message,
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
        text: `${name} <${email}>\nSize: ${doc.artworkSize || 'n/a'}\nWood: ${doc.woodPreference}\n\n${message}\n\n${process.env.NEXT_PUBLIC_SERVER_URL}/admin/collections/quote-requests/${doc.id}`,
      })
      .catch(() => null)
  }
  return { ok: true }
}
