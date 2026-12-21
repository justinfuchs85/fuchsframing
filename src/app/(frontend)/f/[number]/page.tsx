import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import { payloadClient } from '@/lib/payload'
import { imageUrl } from '@/lib/media'
import { frameName, frameNo, framePath, parseFrameNo } from '@/lib/frames'
import { FrameRecord } from '../../components/FrameRecord'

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

  return <FrameRecord f={f} number={n} />
}
