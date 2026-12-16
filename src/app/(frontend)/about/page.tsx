import type { Metadata } from 'next'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { payloadClient } from '@/lib/payload'
import { imageUrl } from '@/lib/media'
import { FrameArt } from '../components/FrameArt'
import { Reveal } from '../components/Reveal'

export const metadata: Metadata = { title: 'About', description: 'Fuchs Framing is a one-person woodworking shop in Grand Rapids making hardwood picture frames.' }
export const revalidate = 60

export default async function About() {
  const payload = await payloadClient()
  const about = await payload.findGlobal({ slug: 'about-page', depth: 1 }).catch(() => null)
  const photo = imageUrl(about?.photo, 'large')
  return (
    <div className="page-top">
      <div className="wrap about">
        <Reveal className="about-media">
          {photo ? <div className="photo marked"><img src={photo} alt="" /></div> : <FrameArt wood="walnut" ratio="4 / 5" variant={2} thickness="wide" />}
        </Reveal>
        <Reveal className="about-copy" delay={100}>
          <h1>{about?.headline || 'A one-person shop in Grand Rapids.'}</h1>
          {about?.body ? (
            <div className="prose"><RichText data={about.body} /></div>
          ) : (
            <div className="prose">
              <p>I make picture frames because I like being in the shop, and a frame is a good excuse to work with a nice board. Most of my wood comes from a local sawmill, and I build in small batches.</p>
              <p>That means you will sometimes find a knot, a streak of sapwood or a faint saw mark. I leave those in when they add something. If you want something cleaner, tell me and I will pick the board to match.</p>
              <p>Every frame here was made by me, start to finish.</p>
            </div>
          )}
          <div className="btn-row">
            <Link href="/shop" className="btn">Shop frames</Link>
            <Link href="/custom-framing" className="btn btn-ghost">Custom framing</Link>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
