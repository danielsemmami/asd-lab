import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { chInk } from '../../../lib/palette'
import { useProgress } from '../../../lib/progress'
import type { Algorithm } from '../../../lib/types'
import { chapters } from '../content/capitoli'
import { Anteprima } from './Anteprima'

/** Un metodo con la sua animazione in piccolo. La costa colorata dice a quale famiglia appartiene. */
export function SchedaMetodo({ a, breve }: { a: Algorithm; breve?: boolean }) {
  const { p } = useProgress()
  const [sopra, setSopra] = useState(false)
  const provato = (p.topics[`algo:${a.id}`]?.correct ?? 0) > 0
  const su = { onMouseEnter: () => setSopra(true), onMouseLeave: () => setSopra(false), onFocus: () => setSopra(true), onBlur: () => setSopra(false) }
  return (
    <Link to={`/algoritmo/${a.id}?vista=guarda`} {...su} className="salta group flex h-full flex-col overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
      <span className="block overflow-hidden bg-[#fbfdfc]" style={{ borderBottom: `4px solid ${chInk(a.chapter)}` }}>
        <Anteprima algo={a} corre={sopra} />
      </span>
      <span className="flex flex-1 flex-col gap-1 px-3 py-2.5 sm:px-4 sm:py-3">
        <span className="flex items-start justify-between gap-2">
          <span className="font-display text-[15.5px] font-semibold leading-[1.18] text-balance sm:text-[17px] lg:text-[18px]">{a.name.replace('Fattorizzazione', 'Fattoriz\u00ADzazione')}</span>
          {provato && (
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pine text-white">
              <Check size={13} strokeWidth={4} aria-label="già provato" />
            </span>
          )}
        </span>
        {breve ? <span className="text-[14.5px] text-lead">{chapters[a.chapter - 1].short}</span> : <span className="hidden text-[15px] leading-snug text-ink-soft sm:block">{a.blurb}</span>}
      </span>
    </Link>
  )
}
