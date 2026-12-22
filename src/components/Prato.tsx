import { motion, useReducedMotion } from 'framer-motion'
import { useRef, useState, type MouseEvent } from 'react'
import { bus } from '../lib/bus'
import { Cipresso, Papera, T } from './disegno'

const W = 1200
const H = 150
const terra = (x: number) => 74 - 16 * Math.sin((x + 120) / 210) - 6 * Math.sin(x / 74)
const forma = (f: (x: number) => number) => `M-10 ${H + 5} ${Array.from({ length: 62 }, (_, i) => `L${i * 20 - 10} ${f(i * 20 - 10).toFixed(1)}`).join(' ')} L${W + 10} ${H + 5} Z`
const PETALI = ['#ff8fab', '#ffcb3d', '#ffffff', '#c9b6f7', '#ffa256', '#d03a28']

interface Fiore {
  id: number
  x: number
  y: number
  c: string
  h: number
}

function Fiorellino({ c, h }: { c: string; h: number }) {
  return (
    <>
      <path d={`M0 0 Q2 ${-h / 2} 0 ${-h}`} stroke={T.pino} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d={`M0 ${-h * 0.35} q7 -6 10 -2 q-4 5 -10 2`} fill={T.pino} />
      <g transform={`translate(0 ${-h})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-4.6" rx="3.3" ry="4.6" fill={c} transform={`rotate(${a})`} />
        ))}
        <circle r="2.7" fill={c === '#ffcb3d' ? '#ffa256' : '#ffcb3d'} />
      </g>
    </>
  )
}

/** Il prato in fondo a ogni pagina: dove tocchi nasce un fiore. */
export function Prato() {
  const fermo = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const [fiori, setFiori] = useState<Fiore[]>([])
  const pianta = (e: MouseEvent) => {
    const m = ref.current?.getScreenCTM()
    if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    if (p.y < terra(p.x) - 4) return
    bus.emit({ type: 'sound', kind: 'pop' })
    setFiori((f) => [...f.slice(-59), { id: (f.at(-1)?.id ?? 0) + 1, x: p.x, y: Math.max(p.y, terra(p.x) + 6), c: PETALI[Math.floor(Math.random() * PETALI.length)], h: 15 + Math.random() * 12 }])
  }
  return (
    <div className="mt-auto overflow-hidden pt-10" aria-hidden>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="block h-[110px] w-full cursor-pointer sm:h-[150px]" onClick={pianta}>
        <path d={forma((x) => 58 - 20 * Math.sin(x / 170))} fill="#b8e8ac" />
        {[[96, 46], [122, 32], [392, 38], [414, 26], [905, 40], [932, 58], [958, 34]].map(([x, h]) => (
          <g key={x} transform={`translate(${x} ${terra(x) + 4})`}>
            <Cipresso h={h} w={0.8} fill={h > 45 ? T.pinoS : T.pino} />
          </g>
        ))}
        <path d={forma(terra)} fill={T.pratoS} />
        <g className="passeggio">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${i * 27} 104)`}>
              <Papera s={i ? 0.72 : 1.15} fill={i ? '#ffdf80' : T.bianco} />
            </g>
          ))}
        </g>
        {[...fiori].sort((a, b) => a.y - b.y).map((f) => (
          <motion.g key={f.id} initial={{ x: f.x, y: f.y, scale: 0 }} animate={{ x: f.x, y: f.y, scale: 1 }} transition={fermo ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 12 }} style={{ transformBox: 'view-box', originX: 0, originY: 0 }}>
            <Fiorellino c={f.c} h={f.h} />
          </motion.g>
        ))}
      </svg>
      {/* sotto la barra del telefono il prato continua */}
      <div className="h-[calc(62px+env(safe-area-inset-bottom))] lg:hidden" style={{ background: T.pratoS }} />
    </div>
  )
}
