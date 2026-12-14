import { headers as getHeaders } from 'next/headers'
import { payloadClient } from '@/lib/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

/**
 * One-time import of the photos from the old Squarespace site.
 * Log in at /admin first, then open /import-photos. Safe to run twice:
 * photos already imported are skipped, and products that already have
 * images are left alone. Delete this file once the import is done.
 */
const CDN = 'https://images.squarespace-cdn.com/content/v1/6430569f9056230ccd7ce84f/'

const PRODUCTS: Record<string, { alt: string; files: string[] }> = {
  'rustic-11x14-walnut-picture-frame': {
    alt: 'Rustic 11x14 walnut picture frame',
    files: [
      '1706550844966-UJKTZ66TM03FCK7ON7A7/IMG_6580.jpeg',
      '1706550842826-ERY5GIY05FRBE8QNSXOF/IMG_6581.jpeg',
      '1706550843838-85B5RIOR1CYTO7QT7P63/IMG_6585.jpeg',
      '1706550844300-0X9QKUN9E9MMRH8ZHZQR/IMG_6584.jpeg',
    ],
  },
  'handmade-8x10-cherry-picture-frame': {
    alt: 'Handmade 8x10 cherry picture frame',
    files: [
      '1693324777007-4LSBKSKV6SKLJQC6I52L/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2F4cfd4e%2F5230284886%2Fil_fullxfull.5230284886_bdom.jpg',
      '1693324778394-NMJWTFC2D79Z7XSH19C4/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Ffe3225%2F5230283628%2Fil_fullxfull.5230283628_no8d.jpg',
      '1693324779590-2H9LJ2QG73VGVWXU1QPP/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Ff01998%2F5278482049%2Fil_fullxfull.5278482049_apbv.jpg',
      '1693324780559-80CQ6DLZBHFEYOURANWE/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Fd89f51%2F5278482135%2Fil_fullxfull.5278482135_5bg1.jpg',
      '1693324782072-B8DN1F6B2M843JM6IHGZ/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Fa8de25%2F5278482101%2Fil_fullxfull.5278482101_85cn.jpg',
      '1693324783037-CERXD17N90HUPFN6K38C/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Fb126bf%2F5278482131%2Fil_fullxfull.5278482131_osb6.jpg',
    ],
  },
  'handmade-12-walnut-album-frame': {
    alt: 'Handmade 12 inch walnut album frame',
    files: [
      '1693324764994-7UL3TJSKEOV8CK91KET2/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Fe82a6c%2F5282047747%2Fil_fullxfull.5282047747_q8hc.jpg',
      '1693324769726-YOR04VHSA3R3Q6NRAMSG/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2Fdcf003%2F5233854530%2Fil_fullxfull.5233854530_3vo5.jpg',
      '1693324774132-PRFC6YXBC412LJLM4OYW/https%3A%2F%2Fi.etsystatic.com%2F6503866%2Fr%2Fil%2F21fbf5%2F5282047643%2Fil_fullxfull.5282047643_1qp4.jpg',
    ],
  },
  '11-x-14-hand-made-wood-frame': {
    alt: 'Custom 11x14 handmade hardwood picture frame',
    files: ['1694090316387-7EX0KY820JEPILBYXQ33/DSC00674.jpg'],
  },
  'wood-canvas-float-frame': {
    alt: 'Solid wood canvas float frame',
    files: [
      '1681143217689-NEJX8XN5TQATLC184YTY/IMG_9804.jpeg',
      '1681143242818-VO5IE0XHMA00JV65CX3E/IMG_9806.jpeg',
    ],
  },
}

const SITE = {
  hero: { file: '5cde789e-367c-43d9-9096-30d7ab168b38/IMG_3819.jpeg', alt: 'Close-up of a mitered hardwood frame corner' },
  custom: { file: 'efa32f0d-bfef-4b2e-b341-ae6a34b32e55/EEF6DC01-F71A-4AB2-B28B-B5FC943BFC89.jpeg', alt: 'Handmade wood frame detail' },
}

const GALLERY = [
  '1706553833378-KJRHNFE2YMUTEMSYIUKI/image-asset.jpeg',
  '1697630078295-WUM98KR5MKA9I5UTYBM4/image-asset.jpeg',
  '1696589323647-Z3I4C2ODV1TY77JD0GNV/image-asset.jpeg',
  '1694096216588-1J5FQ7XZUHFMMGDN7U5V/image-asset.jpeg',
  '1694007517704-Y1RFZF37DMXBHC3NVP0M/image-asset.jpeg',
  '1694007518637-891FK3VJUXASOQX62CF9/image-asset.jpeg',
  '1694007519480-5I1ZVP05VJM9CMT1HPWM/image-asset.jpeg',
  '1694007520332-8NMB1FX01YGMHOFEJO6F/image-asset.jpeg',
  '1694007521243-4LXCBIVAPD8UKJZD5MC8/image-asset.jpeg',
  '1694007522137-ZJ78AXI2CWF1VSTXBJKI/image-asset.jpeg',
]

export async function GET() {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await getHeaders() })
  if (!user) return new Response('Log in at /admin first, then open this page again.', { status: 401 })

  const log: string[] = []

  const importOne = async (path: string, name: string, alt: string): Promise<number | string> => {
    const filename = `${name}.jpg`
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
    if (existing.docs[0]) {
      log.push(`skip ${filename} (already imported)`)
      return existing.docs[0].id
    }
    const res = await fetch(`${CDN}${path}?format=2500w`, { headers: { Accept: 'image/jpeg' } })
    if (!res.ok) throw new Error(`${filename}: Squarespace answered ${res.status}`)
    const data = Buffer.from(await res.arrayBuffer())
    const doc = await payload.create({
      collection: 'media',
      data: { alt },
      file: { data, mimetype: res.headers.get('content-type') || 'image/jpeg', name: filename, size: data.length },
    })
    log.push(`added ${filename}`)
    return doc.id
  }

  try {
    for (const [slug, { alt, files }] of Object.entries(PRODUCTS)) {
      const found = await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1 })
      const product = found.docs[0]
      const ids: (number | string)[] = []
      for (let i = 0; i < files.length; i++) {
        ids.push(await importOne(files[i], `${slug}-${String(i + 1).padStart(2, '0')}`, alt))
      }
      if (!product) {
        log.push(`no product with slug ${slug}; photos are in Media`)
      } else if (product.images?.length) {
        log.push(`${slug} already has images; left alone`)
      } else {
        await payload.update({ collection: 'products', id: product.id, data: { images: ids.map((image) => ({ image })) } as never })
        log.push(`attached ${ids.length} photos to ${slug}`)
      }
    }

    const heroId = await importOne(SITE.hero.file, 'site-hero', SITE.hero.alt)
    const customId = await importOne(SITE.custom.file, 'site-custom', SITE.custom.alt)
    const home = await payload.findGlobal({ slug: 'home-page', depth: 0 })
    const homeData: Record<string, unknown> = {}
    if (!home.heroImage) homeData.heroImage = heroId
    if (!home.customImage) homeData.customImage = customId
    if (Object.keys(homeData).length) {
      await payload.updateGlobal({ slug: 'home-page', data: homeData as never })
      log.push(`homepage: set ${Object.keys(homeData).join(', ')}`)
    }

    for (let i = 0; i < GALLERY.length; i++) {
      await importOne(GALLERY[i], `gallery-${String(i + 1).padStart(2, '0')}`, 'Handmade wood picture frame by Fuchs Framing')
    }
  } catch (err) {
    log.push(`STOPPED: ${(err as Error).message}`)
    return new Response(log.join('\n') + '\n\nRun it again to pick up where it stopped.', { status: 500 })
  }

  return new Response(log.join('\n') + '\n\nDone. Photos are in Admin → Media.', {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
