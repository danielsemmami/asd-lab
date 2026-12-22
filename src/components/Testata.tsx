import type { ReactNode } from 'react'
import { Paperella, type Oggetto } from './Paperella'

/** Titolo di una pagina, con la paperella di turno accanto. */
export function Testata({ titolo, oggetto, frasi, children, className = '' }: { titolo: ReactNode; oggetto?: Oggetto; frasi?: string[]; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex items-end justify-between gap-4 sm:gap-8 ${className}`}>
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[clamp(36px,7vw,58px)] font-semibold leading-[1.08] [overflow-wrap:anywhere]">{titolo}</h1>
        {children && <div className="mt-3 max-w-[58ch] text-[17px] leading-relaxed">{children}</div>}
      </div>
      {frasi && <Paperella oggetto={oggetto} frasi={frasi} className="w-[86px] self-end sm:w-[136px]" />}
    </div>
  )
}
