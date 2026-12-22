import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpen, Brush, CalendarDays, Dices, FlaskConical, Glasses, GraduationCap, Layers, Pencil, Search, Smartphone, Trophy, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { bus } from '../lib/bus'
import { INK } from '../lib/palette'

export type Oggetto = 'matita' | 'tocco' | 'dadi' | 'carte' | 'ampolla' | 'occhiali' | 'coppa' | 'lente' | 'calendario' | 'telefono' | 'pennello' | 'libro'
export type Umore = 'calma' | 'felice' | 'triste'

const ICONE: Record<Oggetto, LucideIcon> = { matita: Pencil, tocco: GraduationCap, dadi: Dices, carte: Layers, ampolla: FlaskConical, occhiali: Glasses, coppa: Trophy, lente: Search, calendario: CalendarDays, telefono: Smartphone, pennello: Brush, libro: BookOpen }

/** Il marchio, una A fatta di nodi e archi con il cammino acceso. Sta in un quadrato di 40. */
export function Marchio({ vivo }: { vivo?: boolean }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13.2 22.4 L20 8.6 L26.8 22.4" stroke="#7fb2e6" strokeWidth="2.5" />
      <path d="M8.4 32 L13.2 22.4 H26.8 L31.6 32" stroke={INK.yellow} strokeWidth="2.9" className={vivo ? 'cammino' : undefined} />
      <g stroke="none">
        <circle cx="20" cy="8.6" r="3.5" fill="#fff" />
        {[[13.2, 22.4], [26.8, 22.4]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" />)}
        {[[8.4, 32], [31.6, 32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" fill={INK.yellow} />)}
      </g>
    </g>
  )
}

/** Il segno di chi commenta: il marchio quando ascolta, una spunta o una croce quando risponde. */
export function SegnoGuida({ umore = 'calma', oggetto, className = '' }: { umore?: Umore; oggetto?: Oggetto; className?: string }) {
  const Icona = oggetto && ICONE[oggetto]
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden fill="none">
      <motion.rect width="40" height="40" rx="10" initial={false} animate={{ fill: umore === 'felice' ? '#0f7a55' : umore === 'triste' ? '#b8402f' : INK.ink }} transition={{ duration: 0.25 }} />
      {umore === 'calma' ? (
        Icona ? <Icona x={9} y={9} width={22} height={22} color={INK.yellow} strokeWidth={1.7} /> : <Marchio vivo />
      ) : (
        <motion.path key={umore} d={umore === 'felice' ? 'M11.5 20.8 L17.6 26.8 L29 14.4' : 'M13.5 13.5 L26.5 26.5 M26.5 13.5 L13.5 26.5'} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
      )}
    </svg>
  )
}

/** Il segno da toccare, che risponde con uno dei suoi consigli. */
export function Guida({ frasi, oggetto, umore = 'calma', className = 'w-14', lato = 'sinistra' }: { frasi: string[]; oggetto?: Oggetto; umore?: Umore; className?: string; lato?: 'sinistra' | 'sotto' }) {
  const fermo = useReducedMotion()
  const [detta, setDetta] = useState<number | null>(null)
  const prossima = useRef(0)
  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const parla = () => {
    bus.emit({ type: 'sound', kind: 'tick' })
    setDetta(prossima.current % frasi.length)
    prossima.current++
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setDetta(null), 7000)
  }
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <motion.button type="button" onClick={parla} whileHover={fermo ? undefined : { y: -3 }} whileTap={{ scale: 0.94 }} className="block w-full" aria-label="Chiedi un consiglio" title="Un consiglio">
        <SegnoGuida umore={umore} oggetto={oggetto} className="block w-full" />
      </motion.button>
      <span role="status" className="contents">
        <AnimatePresence mode="wait">
          {detta !== null && (
            <motion.span
              key={detta}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`sopra pointer-events-none absolute z-40 block w-[min(260px,66vw)] rounded-xl bg-ink px-4 py-3 text-left text-[15.5px] font-medium leading-snug text-white ${lato === 'sinistra' ? 'bottom-0 right-[calc(100%+10px)]' : 'right-0 top-[calc(100%+10px)]'}`}
            >
              {frasi[detta]}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  )
}
