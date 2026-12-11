import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="page-top">
      <div className="wrap narrow center-block">
        <h1>That page fell off the wall.</h1>
        <p className="lede">It may have sold, or the link is old.</p>
        <Link href="/shop" className="btn">Go to the shop</Link>
      </div>
    </div>
  )
}
