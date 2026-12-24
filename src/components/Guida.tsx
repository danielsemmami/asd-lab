import { motion } from 'framer-motion'
import { Marchio } from './Marchio'

export type Umore = 'calma' | 'felice' | 'triste'

/** Accompagna le animazioni. A ogni passo la chiocciola fa un giro, e quando rispondi diventa una spunta o una croce. */
export function SegnoGuida({ umore = 'calma', passo = 0, className = '' }: { umore?: Umore; passo?: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden fill="none">
      <motion.rect width="40" height="40" rx="10" initial={false} animate={{ fill: umore === 'felice' ? 'var(--color-pine)' : umore === 'triste' ? 'var(--color-red)' : '#000000' }} transition={{ duration: 0.25 }} />
      {umore === 'calma' ? (
        <Marchio giri={passo} />
      ) : (
        <motion.path key={umore} d={umore === 'felice' ? 'M11.5 20.8 L17.6 26.8 L29 14.4' : 'M13.5 13.5 L26.5 26.5 M26.5 13.5 L13.5 26.5'} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
      )}
    </svg>
  )
}
