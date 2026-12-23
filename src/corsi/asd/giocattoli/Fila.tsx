import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { inOrdine, mossaFila, nuovaFila, scambiMinimi } from './logica'
import { stretto, type Partita } from './tipi'

export default function Fila({ seme, aiuto, dici, vinto, finito }: Partita) {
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
    bus.emit({ type: 'sound', kind: 'tick' })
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
      dici(`Hai preso la colonna ${fila[i]}. Adesso tocca quella con cui scambiarla.`)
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
    <div className="relative w-full self-end overflow-hidden pt-10">
      <div ref={riga} className="relative mx-auto flex h-[250px] max-w-[860px] items-end gap-1.5 border-b-[3px] border-ink px-4 sm:h-[310px] sm:gap-3 sm:px-8">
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
              whileDrag={{ zIndex: 20, scale: 1.04, y: -14 }}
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
              animate={fatto && !fermo ? { y: [0, -12, 0] } : { y: su ? -20 : 0 }}
              transition={fatto ? { duration: 0.7, delay: 0.12 * i, layout: { type: 'spring', stiffness: 260, damping: 24 } } : { type: 'spring', stiffness: 380, damping: 18, layout: { type: 'spring', stiffness: 260, damping: 24 } }}
              className="relative flex h-full min-w-0 flex-1 cursor-grab touch-none items-end justify-center active:cursor-grabbing"
              style={{ zIndex: su ? 10 : 1 }}
              aria-label={`Colonna ${v}, posto ${i + 1}`}
              aria-pressed={presa === i}
            >
              <span
                className={`flex w-full items-start justify-center rounded-t-lg pt-2 font-display text-[22px] font-semibold transition-colors duration-300 sm:pt-3 sm:text-[28px] ${presa === i ? 'bg-violet text-white' : consiglio.includes(v) ? 'bg-yellow' : v === i + 1 ? 'bg-green' : 'bg-blue text-white'}`}
                style={{ height: `${18 + (v / fila.length) * 74}%` }}
              >
                {v}
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
