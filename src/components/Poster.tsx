import { motion, useInView } from 'framer-motion'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Format } from '../lib/arena'
import { medio } from '../lib/palette'
import { FormatArt } from './FormatArt'

// formati in cui si contano le cose fatte, non i punti
const COUNTS = ['duello', 'dimostra', 'pezzi', 'fantasma']
const MLink = motion.create(Link)

/** Locandina di un formato: tutta la superficie è un link. */
export function Poster({ f, best, big = false, className = '' }: { f: Format; best?: number; big?: boolean; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const inVista = useInView(ref, { amount: 0.75 })
  const [tocco] = useState(() => window.matchMedia?.('(hover: none)').matches ?? false)
  return (
    <MLink
      ref={ref}
      to={f.to}
      initial="rest"
      animate={tocco && inVista ? 'hover' : 'rest'}
      whileHover="hover"
      whileFocus="hover"
      className={`poster group relative flex flex-col overflow-hidden rounded-3xl ${className}`}
      style={{ background: medio(f.ink) }}
    >
      <div className="relative aspect-[2/1] overflow-hidden">
        <FormatArt id={f.id} />
      </div>
      <div className="relative flex-1 bg-white p-4 sm:p-5 text-ink">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className={`font-display font-semibold leading-[1.12] [overflow-wrap:anywhere] ${big ? 'text-[26px]' : 'text-xl'}`}>{f.name}</h3>
          <span className="shrink-0 text-[13px] font-semibold text-lead">{f.minutes} min</span>
        </div>
        <p className="mt-1.5 text-[14.5px] leading-snug text-ink-soft">{f.desc}</p>
        <p className="mt-2 text-[14px] text-lead">{best === undefined ? 'Ancora da provare' : `${COUNTS.includes(f.id) ? 'Finora' : 'Il tuo record è'} ${best} ${f.unit[best === 1 ? 0 : 1]}`}</p>
      </div>
    </MLink>
  )
}
