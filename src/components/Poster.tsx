import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import type { Format } from '../lib/arena'
import { FormatArt } from './FormatArt'

// formati in cui si contano le cose fatte, non i punti
const COUNTS = ['duello', 'dimostra', 'pezzi', 'fantasma']
const MLink = motion.create(Link)

/** Locandina di un formato: tutta la superficie è un link. */
export function Poster({ f, best, big = false, className = '' }: { f: Format; best?: number; big?: boolean; className?: string }) {
  return (
    <MLink
      to={f.to}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={{ x: 5, y: 5 }}
      className={`poster group relative flex flex-col overflow-hidden rounded-2xl border-2 border-ink ${className}`}
      style={{ background: f.ink, color: f.on }}
    >
      <div className="relative aspect-[2/1] overflow-hidden">
        <FormatArt id={f.id} />
      </div>
      <div className="relative flex-1 border-t-2 border-ink bg-white p-4 text-ink">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className={`font-display font-black leading-[1.02] [overflow-wrap:anywhere] ${big ? 'text-[26px]' : 'text-xl'}`}>{f.name}</h3>
          <span className="shrink-0 text-[13px] font-bold text-lead">{f.minutes} min</span>
        </div>
        <p className="mt-1.5 text-[14.5px] leading-snug text-ink-soft">{f.desc}</p>
        <p className="mt-2 text-[13.5px] font-bold">{best === undefined ? 'Mai provato' : `${COUNTS.includes(f.id) ? 'Finora' : 'Il tuo record'}: ${best} ${f.unit[best === 1 ? 0 : 1]}`}</p>
      </div>
    </MLink>
  )
}
