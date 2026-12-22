import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { DisegnoPapera } from '../components/Paperella'
import { bus } from '../lib/bus'
import { makeRng } from '../lib/rng'
import { inOrdine, mossaFila, nuovaFila, scambiMinimi } from './logica'
import { stretto, type Partita } from './tipi'

export default function Papere({ seme, aiuto, dici, vinto, finito }: Partita) {
  const fermo = useReducedMotion()
  const [inizio] = useState(() => nuovaFila(makeRng(seme), stretto() ? 5 : 7))
  const [fila, setFila] = useState(inizio)
  const [presa, setPresa] = useState<number | null>(null)
  const [consiglio, setConsiglio] = useState<number[]>([])
  const [scambi, setScambi] = useState(0)
  const riga = useRef<HTMLDivElement>(null)
  const trascina = useRef(false)
  const fatto = inOrdine(fila)
  const minimo = scambiMinimi(inizio)

  const scambia = (i: number, j: number) => {
    setPresa(null)
    setConsiglio([])
    if (i === j || fatto) return
    const a = [...fila]
    ;[a[i], a[j]] = [a[j], a[i]]
    const k = scambi + 1
    setFila(a)
    setScambi(k)
    bus.emit({ type: 'sound', kind: 'qua' })
    if (inOrdine(a)) {
      if (k <= minimo) vinto(`Tutte in fila in ${k} scambi, e meno di così non si può.`)
      else finito(`Tutte in fila in ${k} scambi. Ne bastavano ${minimo}, prova a mettere ogni volta al suo posto la più piccola che manca.`)
      return
    }
    const ok = a.filter((x, n) => x === n + 1).length
    dici(ok ? `${ok} su ${a.length} ${ok === 1 ? 'è già al suo posto' : 'sono già al loro posto'}. Finora ${k === 1 ? 'uno scambio' : `${k} scambi`}.` : `Nessuna è ancora al suo posto. Finora ${k === 1 ? 'uno scambio' : `${k} scambi`}.`)
  }
  const tocca = (i: number) => {
    if (trascina.current || fatto) return
    if (presa === null) {
      setPresa(i)
      bus.emit({ type: 'sound', kind: 'pop' })
      dici(`Hai preso la papera numero ${fila[i]}. Adesso tocca quella con cui scambiarla.`)
    } else scambia(presa, i)
  }

  useEffect(() => {
    const m = aiuto ? mossaFila(fila) : null
    if (!m) return
    setConsiglio([fila[m[0]], fila[m[1]]])
    dici(`La più piccola fuori posto è la ${fila[m[1]]}. Scambiala con la ${fila[m[0]]}, che occupa il suo posto.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="relative w-full self-end overflow-hidden pt-16 sm:pt-20">
      <svg viewBox="0 0 1000 200" preserveAspectRatio="xMidYMin slice" className="pointer-events-none absolute inset-x-0 top-0 h-[190px] w-full" aria-hidden>
        {[[120, 60, 1], [560, 22, 0.8], [830, 84, 1.15]].map(([x, y, s]) => (
          <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M22 50 q-20 0 -20 -14 q0 -14 18 -15 q5 -17 27 -16 q18 1 23 14 q8 -7 19 -4 q12 3 13 14 q20 -2 22 11 q0 11 -17 11 z" fill="#fff" opacity="0.75" />
        ))}
      </svg>
      {/* lo stagno dietro, le onde davanti */}
      <svg viewBox="0 0 600 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[84px] w-full sm:h-[128px]" aria-hidden>
        <path d="M0 14 Q75 2 150 12 T300 12 T450 12 T600 12 V60 H0 Z" fill="#56b3e0" />
      </svg>
      <div ref={riga} className="relative mx-auto flex items-end px-1 pb-5 sm:px-6 sm:pb-10">
        {fila.map((v, i) => {
          const su = presa === i || consiglio.includes(v)
          return (
            <motion.button
              key={v}
              layout
              type="button"
              drag={fatto ? false : 'x'}
              dragSnapToOrigin
              dragElastic={1}
              dragMomentum={false}
              whileDrag={{ zIndex: 20, scale: 1.12, y: -26 }}
              onDragStart={() => {
                trascina.current = true
                setPresa(null)
              }}
              onDragEnd={(_, g) => {
                window.setTimeout(() => (trascina.current = false), 60)
                const r = riga.current!.getBoundingClientRect()
                const j = Math.floor(((g.point.x - window.scrollX - r.left) / r.width) * fila.length)
                scambia(i, Math.max(0, Math.min(fila.length - 1, j)))
              }}
              onClick={() => tocca(i)}
              animate={fatto && !fermo ? { y: [0, -30, 0, -12, 0] } : { y: su ? -20 : 0 }}
              transition={fatto ? { duration: 0.7, delay: 0.12 * i, layout: { type: 'spring', stiffness: 260, damping: 24 } } : { type: 'spring', stiffness: 380, damping: 18, layout: { type: 'spring', stiffness: 260, damping: 24 } }}
              className="relative flex min-w-0 flex-1 cursor-grab touch-none items-end justify-center active:cursor-grabbing"
              style={{ zIndex: su ? 10 : 1 }}
              aria-label={`Papera numero ${v}, posto ${i + 1}`}
              aria-pressed={presa === i}
            >
              <span className={`block shrink-0 ${su ? 'drop-shadow-[0_10px_0_rgba(23,54,45,0.16)]' : ''}`} style={{ width: `${62 + (v / fila.length) * 62}%` }}>
                <DisegnoPapera umore={fatto ? 'felice' : 'calma'} segno={v} className="block w-full" />
              </span>
            </motion.button>
          )
        })}
      </div>
      <svg viewBox="0 0 600 24" preserveAspectRatio="none" className="onda pointer-events-none absolute -inset-x-3 bottom-0 h-[24px] w-[calc(100%+24px)] sm:h-[40px]" aria-hidden>
        <path d="M0 9 Q25 1 50 9 T100 9 T150 9 T200 9 T250 9 T300 9 T350 9 T400 9 T450 9 T500 9 T550 9 T600 9 V24 H0 Z" fill="#2f96c9" />
      </svg>
    </div>
  )
}
