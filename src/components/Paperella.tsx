import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { bus } from '../lib/bus'
import { T } from './disegno'

/*
  La paperella di gomma. Chi programma ne tiene una sulla scrivania e le spiega
  il codice ad alta voce, così spesso l'errore salta fuori da solo.
*/
export type Oggetto = 'matita' | 'tocco' | 'dadi' | 'carte' | 'ampolla' | 'occhiali' | 'coppa' | 'lente' | 'calendario' | 'telefono' | 'pennello' | 'libro'
export type Umore = 'calma' | 'felice' | 'triste'

const giallo = '#ffcb3d'
const ambra = '#f2b229'
const testo = { fontFamily: "'Literata Variable', serif", fontWeight: 700 }

const COSE: Record<Oggetto, JSX.Element> = {
  matita: (
    <g transform="rotate(-32 44 74)">
      <rect x="8" y="69" width="50" height="9" rx="1.5" fill="#1c73b3" />
      <path d="M8 69 L-4 73.5 L8 78 Z" fill="#fff6e3" />
      <path d="M-4 73.5 l4.6 -1.7 v3.4 z" fill={T.ink} />
      <rect x="54" y="69" width="7" height="9" rx="2" fill="#ff8fab" />
    </g>
  ),
  tocco: (
    <g>
      <path d="M28 17 v8 q18 9 36 0 v-8 z" fill="#5a3bab" />
      <path d="M46 1 L80 14 L46 27 L12 14 Z" fill="#7550cf" />
      <path d="M46 14 L74 19 V32" stroke={giallo} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="74" cy="34" r="3.6" fill={giallo} />
    </g>
  ),
  dadi: (
    <g>
      <g transform="rotate(-14 14 88)">
        <rect x="0" y="74" width="26" height="26" rx="6" fill="#fff" stroke="#bcdccd" />
        {[[7, 81], [19, 93], [13, 87]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.7" fill={T.mela} />)}
      </g>
      <g transform="rotate(12 36 92)">
        <rect x="27" y="83" width="20" height="20" rx="5" fill="#ff8fab" />
        {[[33, 89], [41, 97], [41, 89], [33, 97]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill="#fff" />)}
      </g>
    </g>
  ),
  carte: (
    <g>
      <rect x="4" y="62" width="25" height="36" rx="4" fill="#55cdbd" transform="rotate(-24 16 98)" />
      <rect x="10" y="60" width="25" height="36" rx="4" fill="#ff8fab" transform="rotate(-6 22 98)" />
      <g transform="rotate(12 30 98)">
        <rect x="18" y="60" width="25" height="36" rx="4" fill="#fff" stroke="#bcdccd" />
        <text x="30.5" y="84" textAnchor="middle" fontSize="17" fill={T.viola} style={testo}>?</text>
      </g>
    </g>
  ),
  ampolla: (
    <g>
      <path d="M12 60 h14 v14 l12 24 q2 5 -4 5 h-30 q-6 0 -4 -5 l12 -24 z" fill="#ffffff" stroke="#8fd3f4" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M5 88 h28 l4 9 q2 4 -3 4 h-30 q-5 0 -3 -4 z" fill="#ff8fab" />
      <circle cx="14" cy="94" r="2.6" fill="#fff" />
      <circle cx="24" cy="91" r="1.8" fill="#fff" />
      <circle cx="19" cy="52" r="3" fill="#ffb8ca" className="galleggia" />
    </g>
  ),
  occhiali: (
    <g>
      <path d="M22 25 h28 l-2 9 q-3 5 -8 4 q-4 -1 -4 -6 h-3 q-1 6 -6 6 q-5 -1 -5 -6 z" fill={T.ink} />
      <path d="M50 26 L67 23" stroke={T.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M26 28 l5 0 M39 28 l5 0" stroke="#8fd3f4" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  coppa: (
    <g>
      <path d="M4 66 h30 v8 q0 15 -15 15 q-15 0 -15 -15 z" fill={giallo} stroke={ambra} strokeWidth="1.6" />
      <path d="M4 69 q-9 0 -7 8 q2 6 9 6 M34 69 q9 0 7 8 q-2 6 -9 6" stroke={ambra} strokeWidth="3.2" fill="none" />
      <path d="M16 88 h6 v7 h-6 z" fill={ambra} />
      <rect x="8" y="94" width="22" height="8" rx="2" fill="#7550cf" />
    </g>
  ),
  lente: (
    <g transform="rotate(-20 20 80)">
      <circle cx="18" cy="74" r="15" fill="#d3ecfc" stroke="#7550cf" strokeWidth="5" />
      <path d="M18 91 v16" stroke="#7550cf" strokeWidth="7" strokeLinecap="round" />
      <path d="M10 70 q3 -6 9 -6" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  calendario: (
    <g transform="rotate(-7 20 82)">
      <rect x="2" y="64" width="36" height="37" rx="5" fill="#fff" stroke="#bcdccd" />
      <path d="M2 75 V69 q0 -5 5 -5 h26 q5 0 5 5 v6 z" fill={T.mela} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={7 + (i % 3) * 10} y={80 + Math.floor(i / 3) * 9} width="6" height="6" rx="1.5" fill={i === 4 ? giallo : '#d3ecfc'} />)}
    </g>
  ),
  telefono: (
    <g transform="rotate(-10 20 82)">
      <rect x="6" y="58" width="26" height="45" rx="6" fill={T.ink} />
      <rect x="9" y="62" width="20" height="35" rx="2" fill="#8fd3f4" />
      <path d="M9 88 q10 -8 20 -1 v8 q0 2 -2 2 h-16 q-2 0 -2 -2 z" fill="#86cf66" />
    </g>
  ),
  pennello: (
    <g transform="rotate(-36 40 76)">
      <rect x="10" y="73" width="46" height="6.5" rx="3" fill="#996641" />
      <rect x="4" y="72" width="9" height="8.5" fill="#97a69f" />
      <path d="M4 71.5 q-14 -1 -18 6 q6 5 18 3.5 z" fill="#ff8fab" />
    </g>
  ),
  libro: (
    <g>
      <path d="M22 82 Q10 74 -3 79 V101 Q10 96 22 103 Q34 96 47 101 V79 Q34 74 22 82 Z" fill="#fff" stroke={T.blu} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 82 V103 M3 85 q8 -2 13 2 M3 91 q8 -2 13 2 M28 87 q6 -4 13 -2 M28 93 q6 -4 13 -2" stroke={T.blu} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  ),
}

/** Solo il disegno, rivolto verso sinistra. */
export function DisegnoPapera({ umore = 'calma', oggetto, className = '', segno, box }: { umore?: Umore; oggetto?: Oggetto; className?: string; segno?: string | number; box?: { x: number; y: number; width: number; height: number } }) {
  return (
    <svg viewBox="-10 -4 130 114" className={`overflow-visible ${className}`} aria-hidden fill="none" {...box}>
      <ellipse cx="63" cy="103" rx="42" ry="6" fill="rgb(23 54 45 / 0.13)" />
      <path d="M102 60 C113 45 109 38 98 47 C88 55 76 54 68 50 C56 45 32 48 24 64 C16 84 36 102 62 102 C88 102 105 84 102 60 Z" fill={giallo} />
      <path d="M24 70 C18 88 38 102 62 102 C84 102 99 90 102 73 C92 90 74 94 58 93 C42 92 29 85 24 70 Z" fill={ambra} opacity="0.55" />
      <motion.path d="M89 67 C79 58 58 60 51 71 C59 88 81 88 89 67 Z" fill={ambra} style={{ originX: '85%', originY: '20%' }} animate={{ rotate: umore === 'felice' ? [0, 26, -6, 22, 0] : umore === 'triste' ? -12 : 0 }} transition={{ duration: 0.6 }} />
      <circle cx="46" cy="34" r="23" fill={giallo} />
      <path d="M34 17 q10 -7 21 -1" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
      <path d="M27 28 C14 24 5 30 5 35 C9 43 19 45 29 41 Z" fill="#ff8a3d" />
      {umore === 'felice' ? <path d="M7 36 q11 12 22 5 l-1 -6 z" fill="#d03a28" /> : <path d="M6 35.5 C14 36.5 20 35.5 27 34" stroke="#c9571a" strokeWidth="2" strokeLinecap="round" />}
      <circle cx="47" cy="42" r="4.6" fill="#ff8fab" opacity="0.75" />
      {umore === 'felice' ? (
        <path d="M35 30 q4.5 -7 9 0" stroke={T.ink} strokeWidth="3.2" strokeLinecap="round" />
      ) : (
        <g className="occhio">
          <ellipse cx="40" cy="29" rx="3.5" ry="4.4" fill={T.ink} />
          <circle cx="38.8" cy="27.3" r="1.3" fill="#fff" />
        </g>
      )}
      {umore === 'triste' && (
        <>
          <path d="M34 21 l9 -3" stroke={T.ink} strokeWidth="2.4" strokeLinecap="round" />
          <motion.path d="M52 33 q-4 7 0 8 q4 -1 0 -8 z" fill="#56b3e0" initial={{ y: 0, opacity: 0 }} animate={{ y: 14, opacity: [0, 1, 0] }} transition={{ duration: 1.1, repeat: 1 }} />
        </>
      )}
      {segno !== undefined && (
        <text x="70" y="90" textAnchor="middle" fontSize="31" fill={T.ink} style={testo}>
          {segno}
        </text>
      )}
      {oggetto && COSE[oggetto]}
    </svg>
  )
}

/** Papera da toccare: salta, fa qua e dice una delle sue frasi. */
export function Paperella({ frasi, oggetto, umore = 'calma', className = 'w-24', lato = 'sinistra' }: { frasi: string[]; oggetto?: Oggetto; umore?: Umore; className?: string; lato?: 'sinistra' | 'sotto' }) {
  const salto = useAnimationControls()
  const fermo = useReducedMotion()
  const [detta, setDetta] = useState<number | null>(null)
  const prossima = useRef(0)
  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (umore === 'calma' || fermo) return
    void salto.start(umore === 'felice' ? { y: [0, -26, 0, -12, 0], rotate: [0, -8, 6, 0, 0], transition: { duration: 0.8 } } : { x: [0, -5, 5, -3, 0], transition: { duration: 0.45 } })
  }, [umore, fermo, salto])
  const parla = () => {
    bus.emit({ type: 'sound', kind: 'qua' })
    if (!fermo) void salto.start({ y: [0, -22, 0], scaleY: [1, 1.06, 0.9, 1], transition: { duration: 0.42 } })
    setDetta(prossima.current % frasi.length)
    prossima.current++
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setDetta(null), 7000)
  }
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <motion.button type="button" onClick={parla} animate={salto} whileHover={fermo ? undefined : { rotate: -4 }} style={{ originY: 1 }} className="block w-full" aria-label="Chiedi un consiglio alla paperella">
        <DisegnoPapera umore={umore} oggetto={oggetto} className="block w-full" />
      </motion.button>
      <span role="status" className="contents">
        <AnimatePresence mode="wait">
          {detta !== null && (
            <motion.span
              key={detta}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className={`sopra pointer-events-none absolute z-40 block w-[min(250px,66vw)] rounded-2xl border border-line bg-white px-4 py-3 text-left text-[15.5px] font-medium leading-snug ${lato === 'sinistra' ? 'bottom-[45%] right-[calc(100%-6px)] origin-bottom-right rounded-br-sm' : 'right-0 top-[calc(100%+6px)] origin-top-right rounded-tr-sm'}`}
            >
              {frasi[detta]}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  )
}
