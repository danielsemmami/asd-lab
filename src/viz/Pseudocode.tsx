import { motion } from 'framer-motion'
import { Colorato } from '../components/Codice'
import { corso } from '../corsi/attivo'

export function Pseudocode({ lines, active }: { lines: string[]; active?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border-[1.5px] border-line bg-white text-ink">
      <ol className="isolate overflow-x-auto py-3 font-mono text-[12.5px] leading-[1.75]" aria-label={corso.codice.python ? 'Codice Python' : 'Pseudocodice'}>
        {lines.map((l, i) => {
          const isActive = active === i + 1
          const [code, comment] = corso.codice.python ? [l] : l.split('▷')
          return (
            <li key={i} className="relative flex whitespace-pre pr-3" aria-current={isActive ? 'step' : undefined}>
              {isActive && <motion.div layoutId="pc-hl" className="absolute inset-y-0 left-1 right-1 -z-10 rounded-md bg-yellow-soft" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
              <span className={`relative w-8 shrink-0 select-none pr-2 text-right ${isActive ? 'font-semibold text-ink' : 'text-lead'}`}>{l.trim() ? i + 1 : ''}</span>
              <span className={`relative ${isActive ? 'font-semibold text-ink' : 'text-ink'}`}>
                {corso.codice.python ? <Colorato testo={l} /> : code}
                {comment !== undefined && <span className="text-lead">▷{comment}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
