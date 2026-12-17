'use client'
import { useDocumentInfo } from '@payloadcms/ui'

/** "Print work order" on a quote. Opens the printable sheet in a new tab. */
export function WorkOrderButton() {
  const { id } = useDocumentInfo()
  const style: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 16px', borderRadius: 8, background: 'var(--theme-elevation-900)', color: 'var(--theme-elevation-0)', fontWeight: 600, fontSize: 14, textDecoration: 'none' }
  return (
    <div style={{ margin: '4px 0 18px' }}>
      {id ? (
        <a href={`/work-order?quote=${id}`} target="_blank" rel="noreferrer" style={style}>Print work order</a>
      ) : (
        <span style={{ color: 'var(--theme-elevation-600)', fontSize: 13 }}>Save the quote to print a work order.</span>
      )}
    </div>
  )
}
