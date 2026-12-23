import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { costoHuffman, nuovePalline } from './logica'
import type { Partita } from './tipi'

interface Goccia {
  id: string
  v: number
  c: string
}
const TINTE = ['#ee829c', '#f7bf3c', '#4fc0b5', '#a9d2ec', '#c9b6f7', '#f29c55']

export default function Gocce({ seme, aiuto, dici, vinto, finito }: Partita) {
  const [pesi] = useState(() => nuovePalline(makeRng(seme)))
  const [gocce, setGocce] = useState<Goccia[]>(() => pesi.map((v, i) => ({ id: `g${i}`, v, c: TINTE[i] })))
  const [presa, setPresa] = useState<string | null>(null)
  const [consiglio, setConsiglio] = useState<string[]>([])
  const [conti, setConti] = useState<string[]>([])
  const [speso, setSpeso] = useState(0)
  const trascina = useRef(false)
  const minimo = costoHuffman(pesi)
  const tot = pesi.reduce((a, b) => a + b, 0)

  const unisci = (a: string, b: string) => {
    setPresa(null)
    setConsiglio([])
    if (a === b) return
    const x = gocce.find((g) => g.id === a)
    const y = gocce.find((g) => g.id === b)
    if (!x || !y) return
    const s = x.v + y.v
    const nuovo = speso + s
    setGocce(gocce.filter((g) => g.id !== a).map((g) => (g.id === b ? { id: `${a}${b}`, v: s, c: `color-mix(in oklab, ${x.c} ${Math.round((x.v / s) * 100)}%, ${y.c})` } : g)))
    setConti([...conti, `${x.v} + ${y.v} = ${s}`])
    setSpeso(nuovo)
    bus.emit({ type: 'sound', kind: 'pop' })
    if (gocce.length > 2) return dici(`${x.v} e ${y.v} fanno ${s}. In tutto hai speso ${nuovo}.`)
    if (nuovo === minimo) vinto(`Una goccia sola con ${nuovo} di spesa, il minimo possibile.`)
    else finito(`Una goccia sola con ${nuovo} di spesa. Si poteva fare con ${minimo}, unendo ogni volta le due più leggere.`)
  }
  const tocca = (id: string) => {
    if (trascina.current || gocce.length === 1) return
    if (presa) return unisci(presa, id)
    setPresa(id)
    bus.emit({ type: 'sound', kind: 'tick' })
    dici('Con quale la vuoi unire?')
  }
  useEffect(() => {
    if (!aiuto || gocce.length < 2) return
    const [a, b] = [...gocce].sort((x, y) => x.v - y.v)
    setConsiglio([a.id, b.id])
    dici(`Le due più leggere sono ${a.v} e ${b.v}. Conviene unire loro, così il peso grande si paga meno volte.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4 pt-6 sm:px-8">
      <div className="flex min-h-[230px] w-full max-w-[860px] flex-wrap items-center justify-center gap-x-4 gap-y-3 sm:gap-x-7">
        <AnimatePresence mode="popLayout">
          {gocce.map((g) => {
            const lato = 58 + Math.sqrt(g.v / tot) * 128
            const su = presa === g.id || consiglio.includes(g.id)
            return (
              <motion.button
                key={g.id}
                layout
                type="button"
                data-goccia={g.id}
                drag={gocce.length > 1}
                dragSnapToOrigin
                dragElastic={1}
                dragMomentum={false}
                whileDrag={{ scale: 1.08, zIndex: 20 }}
                whileHover={{ scale: 1.05 }}
                onDragStart={() => {
                  trascina.current = true
                  setPresa(null)
                }}
                onDragEnd={(_, i) => {
                  window.setTimeout(() => (trascina.current = false), 60)
                  const sotto = document.elementsFromPoint(i.point.x - window.scrollX, i.point.y - window.scrollY).map((e) => (e as HTMLElement).closest<HTMLElement>('[data-goccia]')?.dataset.goccia)
                  const b = sotto.find((x) => x && x !== g.id)
                  if (b) unisci(g.id, b)
                }}
                onClick={() => tocca(g.id)}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, y: su ? -12 : 0, borderRadius: su ? '46% 54% 50% 50%' : '50%' }}
                exit={{ scale: 0, opacity: 0, transition: { duration: 0.16 } }}
                transition={{ type: 'spring', stiffness: 330, damping: 17 }}
                className="relative grid shrink-0 cursor-grab touch-none place-items-center font-display text-[24px] font-semibold active:cursor-grabbing"
                style={{ width: lato, height: lato, background: g.c, boxShadow: `inset -${lato * 0.07}px -${lato * 0.09}px 0 rgb(21 33 58 / 0.13)${su ? ', 0 0 0 5px #fff, 0 0 0 9px #7550cf' : ''}` }}
                aria-pressed={presa === g.id}
                aria-label={`Goccia da ${g.v}`}
              >
                <span className="absolute left-[20%] top-[15%] h-[15%] w-[24%] -rotate-[24deg] rounded-full bg-white/70" />
                {g.v}
              </motion.button>
            )
          })}
        </AnimatePresence>
      </div>
      <ul className="flex min-h-9 flex-wrap justify-center gap-2" aria-label="Unioni fatte">
        {conti.map((c, i) => (
          <motion.li key={i} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-xl bg-white/80 px-3 py-1 font-mono text-[14.5px] font-semibold">
            {c}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
