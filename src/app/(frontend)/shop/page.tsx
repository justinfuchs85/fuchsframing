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
    items: [
      { label: 'All', q: {} },
      { label: 'Walnut', q: { wood: 'walnut' } },
      { label: 'Cherry', q: { wood: 'cherry' } },
      { label: 'Red Oak', q: { wood: 'oak' } },
      { label: 'Maple', q: { wood: 'maple' } },
    ],
  },
  {
    name: 'Status',
    items: [
      { label: 'Ready to ship', q: { avail: 'in-stock' } },
      { label: 'Made to order', q: { avail: 'made-to-order' } },
    ],
  },
  {
    name: 'Type',
    items: [
      { label: 'Float frames', q: { type: 'float' } },
      { label: 'Album frames', q: { type: 'album' } },
      { label: 'Irregular collection', q: { type: 'irregular' } },
    ],
  },
]

type SP = Promise<{ wood?: string; avail?: string; type?: string }>

export default async function Shop({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const where: Where = { and: [] as Where[] }
  if (sp.wood) (where.and as Where[]).push({ wood: { equals: sp.wood } })
  if (sp.avail) (where.and as Where[]).push({ availability: { equals: sp.avail } })
  if (sp.type) (where.and as Where[]).push({ collection: { equals: sp.type } })

  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'products', where, sort: 'sortOrder', limit: 100, depth: 1 })

  const isActive = (q: Record<string, string>) =>
    JSON.stringify(q) === JSON.stringify(Object.fromEntries(Object.entries(sp).filter(([k, v]) => v && ['wood', 'avail', 'type'].includes(k))))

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
                {g.items.map((f) => {
                  const qs = new URLSearchParams(f.q as Record<string, string>).toString()
                  const on = isActive(f.q as any)
                  return (
                    <Link key={f.label} href={qs ? `/shop?${qs}` : '/shop'} className={on ? 'filter active' : 'filter'} aria-current={on ? 'page' : undefined} scroll={false}>
                      {f.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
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
            <p>Nothing on the shelf in that category right now.</p>
            <p>
              I can build one for you. <Link href="/custom-framing" className="text-link">Request a custom frame</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
