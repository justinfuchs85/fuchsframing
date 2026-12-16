import type { Metadata } from 'next'
import Link from 'next/link'
import type { Where } from 'payload'
import { payloadClient } from '@/lib/payload'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'

export const metadata: Metadata = {
  title: 'Shop handmade wood picture frames',
  description: 'Walnut, cherry, oak and maple picture frames, album frames and canvas float frames, handmade in Grand Rapids.',
}
export const revalidate = 60

const GROUPS = [
  {
    name: 'Wood',
    key: 'wood',
    items: [
      { label: 'Walnut', v: 'walnut' },
      { label: 'Cherry', v: 'cherry' },
      { label: 'Red Oak', v: 'oak' },
      { label: 'Maple', v: 'maple' },
    ],
  },
  {
    name: 'Status',
    key: 'avail',
    items: [
      { label: 'Ready to ship', v: 'in-stock' },
      { label: 'Made to order', v: 'made-to-order' },
    ],
  },
  {
    name: 'Type',
    key: 'type',
    items: [
      { label: 'Picture frames', v: 'picture' },
      { label: 'Float frames', v: 'float' },
      { label: 'Album frames', v: 'album' },
      { label: 'Irregular collection', v: 'irregular' },
    ],
  },
] as const
const KEYS = ['wood', 'avail', 'type'] as const

type SP = Promise<{ wood?: string; avail?: string; type?: string }>

export default async function Shop({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const where: Where = { and: [] as Where[] }
  if (sp.wood) (where.and as Where[]).push({ wood: { equals: sp.wood } })
  if (sp.avail) (where.and as Where[]).push({ availability: { equals: sp.avail } })
  if (sp.type) (where.and as Where[]).push({ collection: { equals: sp.type } })

  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'products', where, sort: 'sortOrder', limit: 100, depth: 1 })

  // Each row is one choice; rows combine. A link sets (or clears) its own row and keeps the others.
  const current = Object.fromEntries(KEYS.filter((k) => sp[k]).map((k) => [k, sp[k] as string]))
  const hrefFor = (key: string, v?: string) => {
    const next: Record<string, string> = { ...current }
    if (v) next[key] = v
    else delete next[key]
    const qs = new URLSearchParams(next).toString()
    return qs ? `/shop?${qs}` : '/shop'
  }
  const anyFilter = Object.keys(current).length > 0

  return (
    <div className="page-top">
      <div className="wrap">
        <Reveal className="shop-head">
          <div>
            <h1>The shop</h1>
            <p className="lede">Everything here was built by hand. Ready-to-ship pieces are one of a kind; made-to-order frames are cut once you order.</p>
          </div>
          <span className="count">{String(docs.length).padStart(2, '0')} {docs.length === 1 ? 'piece' : 'pieces'} on the rack</span>
        </Reveal>
        <nav className="filters" aria-label="Filter products">
          {GROUPS.map((g) => (
            <div className="filter-row" key={g.name}>
              <span className="filter-name">{g.name}</span>
              <div className="filter-opts">
                <Link href={hrefFor(g.key)} className={!current[g.key] ? 'filter active' : 'filter'} aria-current={!current[g.key] ? 'true' : undefined} scroll={false}>
                  Any
                </Link>
                {g.items.map((f) => {
                  const on = current[g.key] === f.v
                  return (
                    <Link key={f.v} href={on ? hrefFor(g.key) : hrefFor(g.key, f.v)} className={on ? 'filter active' : 'filter'} aria-current={on ? 'true' : undefined} scroll={false}>
                      {f.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
          {anyFilter ? (
            <div className="filter-clear">
              <Link href="/shop" className="text-link" scroll={false}>Clear filters</Link>
            </div>
          ) : null}
        </nav>
        {docs.length ? (
          <div className="product-grid">
            {docs.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 70}>
                <ProductCard p={p} i={i} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>Nothing on the rack matches all of those right now.</p>
            <p>
              I can build one for you. <Link href="/custom-framing" className="text-link">Request a custom frame</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
