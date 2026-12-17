'use client'
export function PrintBar({ back }: { back: string }) {
  return (
    <div className="wo-bar">
      <a href={back}>← Back to admin</a>
      <span>Letter size, portrait. Turn off headers and footers in the print dialog for a clean sheet.</span>
      <button type="button" className="btn" onClick={() => window.print()}>Print</button>
    </div>
  )
}
