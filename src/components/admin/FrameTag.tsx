'use client'
import { useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { framePath } from '../../lib/frames'

const LIVE = 'https://fuchsframing.com'
const site = process.env.NEXT_PUBLIC_SERVER_URL || LIVE

/** The web address to write to this frame's NFC tag, with a copy button. */
export function FrameTag() {
  const { id } = useDocumentInfo()
  const number = useFormFields(([fields]) => fields?.frameNumber?.value as number | undefined)
  const [copied, setCopied] = useState(false)
  const muted: React.CSSProperties = { color: 'var(--theme-elevation-600)', fontSize: 13, margin: 0 }

  if (!id || !number) return <p style={{ ...muted, marginBottom: 18 }}>Save once to get a frame number and the address for its tag.</p>

  const url = site + framePath(number)
  const btn: React.CSSProperties = { padding: '9px 16px', borderRadius: 8, border: 0, background: 'var(--theme-elevation-900)', color: 'var(--theme-elevation-0)', fontWeight: 600, fontSize: 14, cursor: 'pointer' }
  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div style={{ margin: '4px 0 22px', padding: 16, border: '1px solid var(--theme-elevation-150)', borderRadius: 8, display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
        <code style={{ fontSize: 15, overflowWrap: 'anywhere' }}>{url}</code>
        <button type="button" onClick={copy} style={btn}>{copied ? 'Copied' : 'Copy tag address'}</button>
        <a href={framePath(number)} target="_blank" rel="noreferrer">View page</a>
      </div>
      {site === LIVE ? (
        <p style={muted}>Write this to the tag, tap it to test, then lock it. Locking is permanent.</p>
      ) : (
        <p style={{ ...muted, color: 'var(--theme-error-500)', fontWeight: 600 }}>This is a test address. Don’t write it to a tag. Tags should start with {LIVE}.</p>
      )}
    </div>
  )
}
