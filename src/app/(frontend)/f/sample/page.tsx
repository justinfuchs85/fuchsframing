import type { Metadata } from 'next'
import { SAMPLE_FRAME } from '@/lib/frames'
import { FrameRecord } from '../../components/FrameRecord'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Sample frame',
  description: 'What you see when you tap the tag on the back of a Fuchs Framing frame.',
  robots: { index: false },
}

export default function SampleFramePage() {
  return <FrameRecord f={SAMPLE_FRAME} />
}
