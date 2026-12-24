import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { chInk, medio } from '../../../lib/palette'
import { useProgress } from '../../../lib/progress'
import type { Algorithm } from '../../../lib/types'
import { Anteprima } from '../viz/Mini'

/** Scheda di un algoritmo che si muove davvero. */
export function SchedaAlgo({ a }: { a: Algorithm }) {
  const { p } = useProgress()
  const [sopra, setSopra] = useState(false)
  const provato = (p.topics[`algo:${a.id}`]?.correct ?? 0) > 0
  return (
    <Link
      to={`/algoritmo/${a.id}?vista=guarda`}
      onMouseEnter={() => setSopra(true)}
      onMouseLeave={() => setSopra(false)}
      onFocus={() => setSopra(true)}
      onBlur={() => setSopra(false)}
      className="salta group flex h-full flex-col rounded-[16px] p-2 sm:p-2.5"
      style={{ background: medio(chInk(a.chapter)) }}
    >
      <span className="block overflow-hidden rounded-[15px] bg-white px-1 py-1.5">
        <Anteprima algo={a} corre={sopra} />
      </span>
      <span className="flex flex-1 items-start justify-between gap-1.5 px-1.5 pb-1.5 pt-2.5 sm:px-2">
        <span className="line-clamp-3 font-display text-[15.5px] font-semibold leading-tight sm:text-[17px] lg:text-[19px]">{a.name.replace(/\s*\((?!BFS|DFS).*\)/, '')}</span>
        {provato && (
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pine text-white">
            <Check size={13} strokeWidth={4} aria-label="già provato" />
          </span>
        )}
      </span>
    </Link>
  )
}
