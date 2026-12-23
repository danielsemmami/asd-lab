import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { bus } from '../../../lib/bus'
import { mossaDischi, pioliIniziali, sposta } from './logica'
import type { Partita } from './tipi'

const TINTE = ['#ee829c', '#f7bf3c', '#4fc0b5', '#1c73b3', '#d03a28']
const ALTO = 34
const MOSSE = ['', 'Prima mossa fatta.']
const NOMI = ['primo', 'secondo', 'terzo']

export default function Dischi({ aiuto, dici, vinto, finito }: Partita) {
  const fermo = useReducedMotion()
  const [n, setN] = useState(3)
  const [pali, setPali] = useState(() => pioliIniziali(3))
  const [presa, setPresa] = useState<number | null>(null)
  const [mosse, setMosse] = useState(0)
  const [consiglio, setConsiglio] = useState<[number, number] | null>(null)
  const campo = useRef<HTMLDivElement>(null)
  const trascina = useRef(false)
  const fatta = pali[2].length === n
  const minimo = 2 ** n - 1

  const riparti = (k: number) => {
    setN(k)
    setPali(pioliIniziali(k))
    setPresa(null)
    setMosse(0)
    setConsiglio(null)
    dici(`Con ${k} dischi servono almeno ${2 ** k - 1} mosse.`)
  }
  const muovi = (da: number, a: number) => {
    setPresa(null)
    setConsiglio(null)
    if (da === a || fatta) return
    const q = sposta(pali, da, a)
    if (!q) {
      bus.emit({ type: 'sound', kind: 'ko' })
      dici('Lì sotto c’è un disco più piccolo, e un disco grande non può stargli sopra.', 'triste')
      return
    }
    const k = mosse + 1
    setPali(q)
    setMosse(k)
    bus.emit({ type: 'sound', kind: 'pop' })
    if (q[2].length === n) {
      if (k === minimo) vinto(`Torre spostata in ${k} mosse, il minimo possibile. ${n < 5 ? `Con ${n + 1} dischi ne servono ${2 ** (n + 1) - 1}, vuoi provare?` : 'Con dieci dischi ne servirebbero 1023.'}`)
      else finito(`Torre spostata in ${k} mosse. Se ne possono fare ${minimo}, liberando sempre prima il disco più grande.`)
    } else dici(MOSSE[k] ?? `${k} mosse finora.`)
  }
  const tocca = (p: number) => {
    if (trascina.current || fatta) return
    if (presa !== null) return muovi(presa, p)
    if (!pali[p].length) return dici('Qui non c’è niente da prendere.')
    setPresa(p)
    bus.emit({ type: 'sound', kind: 'tick' })
    dici('Adesso tocca il palo dove vuoi metterlo.')
  }
  useEffect(() => {
    const m = aiuto ? mossaDischi(pali) : null
    if (!m) return
    setConsiglio(m)
    dici(`Sposta il disco in cima al ${NOMI[m[0]]} palo sul ${NOMI[m[1]]}.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="w-full px-3 pt-5 sm:px-6">
      <div className="mx-auto flex w-fit gap-1.5 rounded-2xl bg-white p-1.5" role="group" aria-label="Quanti dischi">
        {[3, 4, 5].map((k) => (
          <button key={k} type="button" onClick={() => riparti(k)} aria-pressed={n === k} className={`min-h-9 rounded-xl px-3.5 text-[15px] font-semibold transition ${n === k ? 'bg-violet text-white' : 'hover:bg-violet-soft'}`}>
            {k} dischi
          </button>
        ))}
      </div>
      <div ref={campo} className="relative mx-auto mt-2 max-w-[820px]" style={{ height: 5 * ALTO + 96 }}>
        {[0, 1, 2].map((p) => (
          <button key={p} type="button" onClick={() => tocca(p)} className="group absolute bottom-0 top-0 w-1/3" style={{ left: `${(p * 100) / 3}%` }} aria-label={`Palo ${p + 1}, ${pali[p].length ? `in cima il disco ${pali[p].at(-1)}` : 'vuoto'}`}>
            <motion.span className={`absolute bottom-6 left-1/2 top-9 w-3.5 -translate-x-1/2 rounded-t-full transition-colors ${consiglio?.[1] === p || (presa !== null && presa !== p) ? 'bg-pine' : 'bg-[#996641] group-hover:bg-[#b5794f]'}`} />
            <span className={`absolute inset-x-1.5 bottom-3 h-4 rounded-full ${p === 2 ? 'bg-pine' : 'bg-[#7a4c2a]'}`} />
          </button>
        ))}
        {pali.flatMap((palo, p) =>
          palo.map((d, k) => {
            const cima = k === palo.length - 1
            const su = cima && (presa === p || consiglio?.[0] === p)
            const largo = 11.5 + ((d - 1) / Math.max(4, n - 1)) * 19
            return (
              <motion.div
                key={`${n}-${d}`}
                drag={cima && !fatta}
                dragSnapToOrigin
                dragElastic={1}
                dragMomentum={false}
                whileDrag={{ scale: 1.06, zIndex: 20 }}
                onDragStart={() => {
                  trascina.current = true
                  setPresa(null)
                }}
                onDragEnd={(_, g) => {
                  window.setTimeout(() => (trascina.current = false), 60)
                  const r = campo.current!.getBoundingClientRect()
                  muovi(p, Math.max(0, Math.min(2, Math.floor(((g.point.x - window.scrollX - r.left) / r.width) * 3))))
                }}
                onClick={() => tocca(p)}
                initial={false}
                animate={{ left: `${(p * 100) / 3 + 100 / 6 - largo / 2}%`, bottom: 28 + k * ALTO + (su ? 26 : 0), rotate: fatta && !fermo ? [0, -3, 3, 0] : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24, rotate: { duration: 0.5, delay: k * 0.08 } }}
                className={`absolute grid place-items-center rounded-full text-[15px] font-bold ${cima ? 'cursor-grab touch-none active:cursor-grabbing' : ''} ${d > 3 ? 'text-white' : ''}`}
                style={{ width: `${largo}%`, height: ALTO - 3, background: TINTE[d - 1], boxShadow: 'inset 0 -5px 0 rgb(21 33 58 / 0.16), inset 0 4px 0 rgb(255 255 255 / 0.4)' }}
                aria-hidden
              >
                {d}
              </motion.div>
            )
          }),
        )}
      </div>
    </div>
  )
}
