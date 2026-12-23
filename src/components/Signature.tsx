import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { makeRng } from '../lib/rng'

/** Firma illeggibile del docente: uno scarabocchio diverso per ogni seme, sempre uguale a sé stesso. */
export function Signature({ seed, draw = false, className }: { seed: number; draw?: boolean; className?: string }) {
  const d = useMemo(() => {
    const r = makeRng(seed * 7919 + 13)
    let x = 6
    let y = 24
    // iniziale alta, poi anelli via via più schiacciati, infine lo svolazzo
    let p = `M${x} ${y} c${r.int(2, 8)} ${-r.int(20, 26)} ${r.int(14, 20)} ${-r.int(14, 22)} ${r.int(8, 14)} ${r.int(2, 8)}`
    x += 14
    const loops = r.int(4, 7)
    for (let i = 0; i < loops; i++) {
      const w = r.int(8, 14)
      const h = Math.max(4, r.int(9, 18) - i * 2)
      p += ` q${w * 0.3} ${-h} ${w * 0.6} ${-h * 0.2} t${w * 0.5} ${r.int(-3, 4)}`
      x += w
    }
    p += ` c${r.int(10, 18)} ${-r.int(4, 14)} ${r.int(8, 16)} ${r.int(6, 14)} ${-r.int(30, 56)} ${r.int(4, 9)}`
    return p
  }, [seed])
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden>
      <motion.path d={d} fill="none" stroke="var(--color-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 1.1, ease: 'easeInOut' }} />
    </svg>
  )
}
