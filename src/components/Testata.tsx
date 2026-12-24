import type { ReactNode } from 'react'

/** Titolo di una pagina. La riga sotto c'è solo quando dice qualcosa che il titolo non dice. */
export function Testata({ titolo, children, className = '' }: { titolo: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h1 className="font-display text-[clamp(36px,7vw,58px)] font-semibold leading-[1.08] [overflow-wrap:anywhere]">{titolo}</h1>
      {children && <div className="mt-2 max-w-[58ch] text-[17px] leading-relaxed text-ink-soft">{children}</div>}
    </div>
  )
}
