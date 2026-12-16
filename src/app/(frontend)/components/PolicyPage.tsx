/** Renders plain policy text: blank lines split paragraphs, "## " lines become headings. */
export function PolicyPage({ title, text, updated }: { title: string; text: string; updated?: string | null }) {
  const blocks = text
    .split(/\n\s*\n/)
    .flatMap((b) => b.split('\n').filter((l) => l.startsWith('## ')).length ? splitHeadings(b) : [b])
    .map((b) => b.trim())
    .filter(Boolean)

  return (
    <div className="page-top">
      <div className="wrap narrow">
        <h1>{title}</h1>
        {updated ? (
          <p className="muted small">Last updated {new Date(updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        ) : null}
        <div className="prose">
          {blocks.map((b, i) => (b.startsWith('## ') ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>))}
        </div>
      </div>
    </div>
  )
}

// A block like "## Heading\nParagraph text" becomes a heading plus a paragraph.
function splitHeadings(block: string) {
  const out: string[] = []
  let buf: string[] = []
  for (const line of block.split('\n')) {
    if (line.startsWith('## ')) {
      if (buf.length) out.push(buf.join(' '))
      buf = []
      out.push(line)
    } else buf.push(line)
  }
  if (buf.length) out.push(buf.join(' '))
  return out
}
